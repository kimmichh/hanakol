const today = () => {
  const d = new Date();
  return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
};
const daysAgo = s => {
  const [a, b, c] = s.split('-').map(Number);
  return Math.round((new Date().setHours(0, 0, 0, 0) - new Date(a, b - 1, c)) / 864e5);
};
const key = d => d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
function satOf(dt) {
  const d = new Date(dt);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 1) % 7));
  return d;
}
function ago(s) {
  const n = daysAgo(s);
  return n === 0
    ? 'النهاردة'
    : n === 1
      ? 'امبارح'
      : n === 2
        ? 'من يومين'
        : n <= 10
          ? 'من ' + AD(n) + ' أيام'
          : n < 14
            ? 'من ' + AD(n) + ' يوم'
            : n < 21
              ? 'من أسبوعين'
              : n < 30
                ? 'من ٣ أسابيع'
                : n < 60
                  ? 'من شهر'
                  : 'من ' + AD(Math.floor(n / 30)) + ' شهور';
}
