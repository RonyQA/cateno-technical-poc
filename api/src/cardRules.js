// Algoritmo de Luhn: valida o dígito verificador de números de cartão.
function isValidLuhn(number) {
  const digits = String(number).replace(/\D/g, '');
  if (digits.length < 13 || digits.length > 19) return false;

  let sum = 0;
  let double = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let d = Number(digits[i]);
    if (double) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
    double = !double;
  }
  return sum % 10 === 0;
}

// Identifica a bandeira pelo prefixo (BIN simplificado).
function detectBrand(number) {
  const n = String(number).replace(/\D/g, '');
  // ELO primeiro: alguns BINs ELO começam com 4 ou 5.
  if (/^(4011|4312|4389|4514|4576|5041|5066|5067|509|6277|6362|6363|650|6516|6550)/.test(n)) return 'ELO';
  if (/^4/.test(n)) return 'VISA';
  if (/^(5[1-5]|2[2-7])/.test(n)) return 'MASTERCARD';
  return 'DESCONHECIDA';
}

// Validade no formato MM/AA; o cartão vale até o último dia do mês.
function isExpired(expiry, now = new Date()) {
  const match = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec(String(expiry));
  if (!match) return true;
  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);
  const endOfMonth = new Date(year, month, 0, 23, 59, 59);
  return now > endOfMonth;
}

// Decide se um pagamento é aprovado. Retorna { approved, reason }.
function authorizePayment(card, amount) {
  if (typeof amount !== 'number' || !(amount > 0)) {
    return { approved: false, reason: 'VALOR_INVALIDO' };
  }
  if (card.status === 'BLOQUEADO') {
    return { approved: false, reason: 'CARTAO_BLOQUEADO' };
  }
  if (amount > card.availableLimit) {
    return { approved: false, reason: 'LIMITE_INSUFICIENTE' };
  }
  return { approved: true, reason: null };
}

module.exports = { isValidLuhn, detectBrand, isExpired, authorizePayment };