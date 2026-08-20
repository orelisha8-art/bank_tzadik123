const CATEGORY_KEYWORDS = {
  'מזון וסופר': ['סופר', 'שופרסל', 'רמי לוי', 'ויקטורי', 'יינות', 'מזון', 'מאפ', 'קפה', 'מסעדה', 'פיצה', 'סושי', 'שוק'],
  תחבורה: ['דלק', 'פנגו', 'רכבת', 'אוטובוס', 'מונית', 'gett', 'yango', 'חניה', 'ביטוח רכב', 'דלק'],
  'בילויים ופנאי': ['קולנוע', 'סינמה', 'תיאטרון', 'הופעה', 'נטפליקס', 'ספוטיפיי', 'spotify', 'netflix', 'משחק'],
  'ביגוד וקניות': ['zara', 'h&m', 'קסטרו', 'renuar', 'aliexpress', 'ali express', 'amazon', 'קניון', 'fox', 'טרמינל'],
  'חשבונות ותשתיות': ['חשמל', 'מים', 'ארנונה', 'סלולר', 'אינטרנט', 'gas', 'בזק', 'פרטנר', 'סלקום', 'הוט'],
  בריאות: ['בית מרקחת', 'סופר פארם', 'super-pharm', 'רופא', 'קופת חולים', 'מכבי', 'כללית', 'לאומית', 'מאוחדת'],
  'משכורת והכנסות': ['משכורת', 'שכר', 'בונוס', 'salary', 'freelance', 'פרילנס'],
};

export function categorize(name) {
  const lower = (name || '').toLowerCase();
  for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    if (keywords.some((k) => lower.includes(k.toLowerCase()))) return category;
  }
  return 'אחר';
}

export function buildInsights(expenses, income) {
  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
  const totalIncome = income.reduce((sum, i) => sum + i.amount, 0);

  const byCategory = {};
  for (const e of expenses) {
    const cat = categorize(e.company);
    byCategory[cat] = (byCategory[cat] || 0) + e.amount;
  }

  const categories = Object.entries(byCategory)
    .map(([category, amount]) => ({
      category,
      amount,
      share: totalExpenses > 0 ? Math.round((amount / totalExpenses) * 100) : 0,
    }))
    .sort((a, b) => b.amount - a.amount);

  const tips = [];
  const top = categories[0];
  if (top && top.share >= 35) {
    tips.push(`${top.share}% מההוצאות שלך מרוכזות בתחום "${top.category}" — כדאי לבדוק אם אפשר לצמצם שם.`);
  }
  if (totalIncome > 0 && totalExpenses > totalIncome) {
    tips.push('ההוצאות שלך גבוהות מההכנסות שדווחו — שווה לעצור ולבנות תקציב חודשי.');
  }
  if (totalIncome > 0 && totalExpenses <= totalIncome * 0.7) {
    tips.push('אתה שומר על יחס בריא בין הכנסות להוצאות — המשך כך.');
  }
  if (expenses.length === 0) {
    tips.push('עדיין אין הוצאות רשומות — ברגע שתתחיל לתעד פעולות תופיע כאן תמונה מלאה.');
  }

  return { totalExpenses, totalIncome, categories, tips };
}
