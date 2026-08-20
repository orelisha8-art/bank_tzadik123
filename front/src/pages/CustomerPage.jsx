import { useEffect, useMemo, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { useBank } from '../context/BankContext';
import { buildInsights, categorize } from '../lib/categorize';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

export default function CustomerPage() {
  const { name } = useParams();
  const navigate = useNavigate();
  const { fetchCustomerByName, addExpense, addIncome, setCurrentUser } = useBank();
  const [customer, setCustomer] = useState(undefined);
  const [showAction, setShowAction] = useState(false);
  const [actionType, setActionType] = useState('expense');
  const [amount, setAmount] = useState('');
  const [company, setCompany] = useState('');
  const [showInsights, setShowInsights] = useState(false);

  const decodedName = decodeURIComponent(name);

  useEffect(() => {
    let active = true;
    fetchCustomerByName(decodedName).then((c) => {
      if (active) setCustomer(c);
    });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [decodedName]);

  useEffect(() => {
    if (customer) setCurrentUser(customer.fullName);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [customer]);

  const insights = useMemo(() => {
    if (!customer) return null;
    return buildInsights(customer.expenses, customer.income || []);
  }, [customer]);

  if (customer === undefined) {
    return (
      <div className="flex min-h-svh items-center justify-center">
        <div className="spinner" aria-label="טוען" />
      </div>
    );
  }
  if (customer === null) {
    return <Navigate to="/" replace />;
  }

  const handleBalance = () => {
    alert(`היתרה שלך היא: ${customer.balance} ש"ח`);
  };

  const handleConfirmAction = async () => {
    const updated =
      actionType === 'expense'
        ? await addExpense(customer.id, { company, amount: Number(amount) })
        : await addIncome(customer.id, { source: company, amount: Number(amount) });
    setCustomer(updated);
    setAmount('');
    setCompany('');
    setShowAction(false);
  };

  const handleExit = () => {
    setCurrentUser(null);
    navigate('/');
  };

  const combinedRows = [
    ...customer.expenses.map((e) => ({ type: 'הוצאה', name: e.company, amount: e.amount })),
    ...(customer.income || []).map((i) => ({ type: 'הכנסה', name: i.source, amount: i.amount })),
  ];

  return (
    <div className="flex min-h-svh items-center justify-center p-4">
      <Card className="relative w-full max-w-sm animate-rise overflow-hidden py-8 shadow-xl">
        <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-l from-primary to-accent" />
        <CardHeader>
          <CardTitle className="text-center text-2xl font-bold">שלום, {customer.fullName}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-2.5">
            <Button className="h-11 bg-accent text-accent-foreground hover:bg-accent/85" onClick={handleBalance}>
              Balance
            </Button>
            <Button className="h-11" onClick={() => setShowAction((prev) => !prev)}>
              Action
            </Button>
            <Button variant="outline" className="h-11" onClick={() => navigate('/Edit')}>
              Edit
            </Button>
            <Button
              variant="outline"
              className="h-11 border-destructive/40 text-destructive hover:bg-destructive/10"
              onClick={handleExit}
            >
              EXIT
            </Button>
          </div>

          <Button
            variant="secondary"
            className="h-11 gap-2 border border-primary/20"
            onClick={() => setShowInsights(true)}
          >
            <Sparkles className="size-4" />
            הוצאות, הכנסות ותובנות AI
          </Button>

          {showAction && (
            <div className="animate-rise flex flex-col gap-3 border-t border-dashed pt-4">
              <div className="grid grid-cols-2 gap-2">
                <Button
                  type="button"
                  variant={actionType === 'expense' ? 'default' : 'outline'}
                  className="h-9"
                  onClick={() => setActionType('expense')}
                >
                  הוצאה
                </Button>
                <Button
                  type="button"
                  variant={actionType === 'income' ? 'default' : 'outline'}
                  className={
                    actionType === 'income' ? 'h-9 bg-accent text-accent-foreground hover:bg-accent/85' : 'h-9'
                  }
                  onClick={() => setActionType('income')}
                >
                  הכנסה
                </Button>
              </div>
              <Input
                type="number"
                placeholder="סכום"
                className="h-11"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
              <Input
                type="text"
                placeholder={actionType === 'expense' ? 'שם חברה' : 'מקור ההכנסה'}
                className="h-11"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
              />
              <Button className="h-11" onClick={handleConfirmAction}>
                אישור {actionType === 'expense' ? 'רכישה' : 'הכנסה'}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={showInsights} onOpenChange={setShowInsights}>
        <DialogContent className="max-h-[85svh] max-w-md overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-right text-lg">הוצאות, הכנסות ותובנות AI</DialogTitle>
          </DialogHeader>

          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-lg border bg-muted/40 p-3 text-right">
                <div className="text-xs font-semibold text-muted-foreground">סה&quot;כ הוצאות</div>
                <div className="text-lg font-bold text-destructive">{insights.totalExpenses}</div>
              </div>
              <div className="rounded-lg border bg-muted/40 p-3 text-right">
                <div className="text-xs font-semibold text-muted-foreground">סה&quot;כ הכנסות</div>
                <div className="text-lg font-bold text-accent">{insights.totalIncome}</div>
              </div>
            </div>

            {insights.categories.length > 0 && (
              <div>
                <h3 className="mb-2 text-right text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  פילוח הוצאות לפי תחום
                </h3>
                <div className="flex flex-col gap-1.5">
                  {insights.categories.map((c) => (
                    <div key={c.category} className="flex items-center gap-2">
                      <span className="w-14 shrink-0 text-left text-xs font-semibold tabular-nums">
                        {c.amount} ({c.share}%)
                      </span>
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                        <div className="h-full rounded-full bg-primary" style={{ width: `${c.share}%` }} />
                      </div>
                      <span className="w-28 shrink-0 text-right text-xs font-medium">{c.category}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {insights.tips.length > 0 && (
              <div className="flex flex-col gap-2 rounded-lg border border-primary/20 bg-primary/5 p-3">
                {insights.tips.map((tip, i) => (
                  <p key={i} className="flex items-start gap-2 text-right text-sm">
                    <Sparkles className="mt-0.5 size-3.5 shrink-0 text-primary" />
                    <span>{tip}</span>
                  </p>
                ))}
              </div>
            )}

            <div>
              <h3 className="mb-2 text-right text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                כל הפעולות
              </h3>
              {combinedRows.length === 0 ? (
                <p className="text-right text-sm text-muted-foreground">אין עדיין פעולות</p>
              ) : (
                <div className="overflow-hidden rounded-lg border">
                  <Table>
                    <TableHeader>
                      <TableRow className="hover:bg-transparent">
                        <TableHead className="text-right">סוג</TableHead>
                        <TableHead className="text-right">תחום</TableHead>
                        <TableHead className="text-right">שם</TableHead>
                        <TableHead className="text-right">סכום</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {combinedRows.map((row, i) => (
                        <TableRow key={i}>
                          <TableCell className="text-right">
                            <Badge
                              variant={row.type === 'הוצאה' ? 'destructive' : 'secondary'}
                              className={row.type === 'הכנסה' ? 'bg-accent/15 text-accent' : ''}
                            >
                              {row.type}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right text-xs text-muted-foreground">
                            {row.type === 'הוצאה' ? categorize(row.name) : '—'}
                          </TableCell>
                          <TableCell className="text-right">{row.name}</TableCell>
                          <TableCell className="text-right font-semibold tabular-nums">{row.amount}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
