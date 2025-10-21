export function usdToKes(amount, rateEnv) {
  const rate = Number(rateEnv || process.env.USD_TO_KES || 129);
  return amount * rate;
}

export function kesToUsd(amount, rateEnv) {
  const rate = Number(rateEnv || process.env.USD_TO_KES || 129);
  return amount / rate;
}





