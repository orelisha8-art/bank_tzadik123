function sortDigitsAscending(number) {
  const digits = String(Math.abs(number)).split('').map(Number);

  for (let i = 1; i < digits.length; i++) {
    const current = digits[i];
    let j = i - 1;
    while (j >= 0 && digits[j] > current) {
      digits[j + 1] = digits[j];
      j--;
    }
    digits[j + 1] = current;
  }

  return Number(digits.join(''));
}

console.log(sortDigitsAscending(642531)); // 123456
console.log(sortDigitsAscending(9081726354)); // 123456789 (leading 0 dropped)
console.log(sortDigitsAscending(5));       // 5
console.log(sortDigitsAscending(1111));    // 1111

module.exports = { sortDigitsAscending };
