const express = require('express');
const crypto = require('crypto');
const { isValidLuhn, detectBrand, isExpired, authorizePayment } = require('./cardRules');

const DEFAULT_LIMIT = 1000;

function createApp() {
  const app = express();
  app.use(express.json());

  // Armazenamento em memória (suficiente para a POC).
  const cards = new Map();
  const transactions = [];

  // O que pode sair na resposta: nunca o número completo do cartão.
  const publicCard = (c) => ({
    token: c.token,
    holder: c.holder,
    last4: c.last4,
    brand: c.brand,
    expiry: c.expiry,
    status: c.status,
    availableLimit: c.availableLimit,
  });

  app.get('/health', (_req, res) => res.json({ status: 'UP' }));

  // Cadastro do cartão na carteira = tokenização.
  app.post('/cards', (req, res) => {
    const { number, holder, expiry } = req.body || {};

    if (!number || !holder || !expiry) {
      return res.status(400).json({ error: 'CAMPOS_OBRIGATORIOS', message: 'number, holder e expiry são obrigatórios' });
    }
    if (!isValidLuhn(number)) {
      return res.status(422).json({ error: 'CARTAO_INVALIDO', message: 'Número de cartão inválido' });
    }
    if (isExpired(expiry)) {
      return res.status(422).json({ error: 'CARTAO_EXPIRADO', message: 'Cartão expirado ou validade inválida' });
    }

    const digits = String(number).replace(/\D/g, '');
    const card = {
      token: `tok_${crypto.randomUUID()}`,
      holder: String(holder).toUpperCase(),
      last4: digits.slice(-4),
      brand: detectBrand(digits),
      expiry,
      status: 'ATIVO',
      availableLimit: DEFAULT_LIMIT,
    };
    cards.set(card.token, card);
    return res.status(201).json(publicCard(card));
  });

  app.get('/cards/:token', (req, res) => {
    const card = cards.get(req.params.token);
    if (!card) return res.status(404).json({ error: 'CARTAO_NAO_ENCONTRADO' });
    return res.json(publicCard(card));
  });

  app.patch('/cards/:token/block', (req, res) => {
    const card = cards.get(req.params.token);
    if (!card) return res.status(404).json({ error: 'CARTAO_NAO_ENCONTRADO' });
    card.status = 'BLOQUEADO';
    return res.json(publicCard(card));
  });

  app.post('/payments', (req, res) => {
    const { token, amount, merchant } = req.body || {};
    const card = cards.get(token);
    if (!card) return res.status(404).json({ error: 'CARTAO_NAO_ENCONTRADO' });

    const result = authorizePayment(card, amount);
    const tx = {
      id: `txn_${crypto.randomUUID()}`,
      token,
      amount,
      merchant: merchant || 'LOJA TESTE',
      status: result.approved ? 'APROVADA' : 'NEGADA',
      reason: result.reason,
      createdAt: new Date().toISOString(),
    };
    transactions.push(tx);

    if (!result.approved) return res.status(422).json(tx);

    card.availableLimit = Number((card.availableLimit - amount).toFixed(2));
    return res.status(201).json({ ...tx, availableLimit: card.availableLimit });
  });

  app.get('/cards/:token/transactions', (req, res) => {
    if (!cards.has(req.params.token)) return res.status(404).json({ error: 'CARTAO_NAO_ENCONTRADO' });
    return res.json(transactions.filter((t) => t.token === req.params.token));
  });

  return app;
}

module.exports = { createApp };