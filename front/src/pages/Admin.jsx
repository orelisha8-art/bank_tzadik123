import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X } from 'lucide-react';
import { useBank } from '../context/BankContext';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';

export default function Admin() {
  const { fetchCustomers, deleteCustomer, deleteExpense } = useBank();
  const [customers, setCustomers] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const navigate = useNavigate();

  const loadCustomers = () => fetchCustomers().then(setCustomers);

  useEffect(() => {
    loadCustomers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selected = customers.find((c) => c.id === selectedId) || null;

  const handleDeleteCustomer = async () => {
    await deleteCustomer(selected.id);
    setSelectedId(null);
    loadCustomers();
  };

  const handleDeleteExpense = async (index) => {
    const updated = await deleteExpense(selected.id, index);
    setCustomers((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
  };

  return (
    <div className="min-h-svh p-4 py-10">
      <div className="mx-auto mb-6 flex max-w-3xl flex-wrap items-center gap-3">
        <h1 className="flex-1 text-right text-2xl font-bold">עמוד בנקאי</h1>
        <Badge className="rounded-full bg-gradient-to-l from-primary to-accent px-3.5 py-1.5 text-sm font-bold text-primary-foreground shadow-sm">
          לקוחות: {customers.length}
        </Badge>
        <Button onClick={() => navigate('/')}>יציאה</Button>
      </div>

      <div className="mx-auto max-w-3xl animate-rise overflow-hidden rounded-2xl border bg-card shadow-sm">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="text-right font-bold text-muted-foreground">שם</TableHead>
              <TableHead className="text-right font-bold text-muted-foreground">ת&quot;ז</TableHead>
              <TableHead className="w-px" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {customers.map((c) => (
              <TableRow key={c.id}>
                <TableCell className="text-right font-semibold">{c.fullName}</TableCell>
                <TableCell className="text-right tabular-nums text-muted-foreground">{c.id}</TableCell>
                <TableCell className="w-px">
                  <Button
                    variant="outline"
                    size="sm"
                    className="whitespace-nowrap border-primary/35 text-primary hover:bg-primary/10"
                    onClick={() => setSelectedId(c.id)}
                  >
                    הצג פרטים
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {customers.length === 0 && (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={3} className="py-8 text-center text-muted-foreground">
                  אין לקוחות רשומים
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={!!selected} onOpenChange={(open) => !open && setSelectedId(null)}>
        <DialogContent className="max-w-sm">
          {selected && (
            <>
              <DialogHeader>
                <DialogTitle className="text-right text-lg">
                  {selected.fullName} — {selected.id}
                </DialogTitle>
              </DialogHeader>
              <p className="text-right text-sm text-muted-foreground">יתרה: {selected.balance} ש&quot;ח</p>
              <h3 className="text-right text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                פעולות
              </h3>
              {selected.expenses.length === 0 && (
                <p className="text-right text-sm text-muted-foreground">אין פעולות</p>
              )}
              <ul className="flex flex-col gap-2">
                {selected.expenses.map((exp, i) => (
                  <li key={i} className="flex items-center gap-2.5 rounded-lg border bg-muted/50 px-3 py-2.5">
                    <span className="flex-1 text-right font-semibold">{exp.company}</span>
                    <span className="font-bold tabular-nums text-accent">{exp.amount}</span>
                    <Button
                      variant="outline"
                      size="icon-sm"
                      className="border-destructive/40 text-destructive hover:bg-destructive/10"
                      onClick={() => handleDeleteExpense(i)}
                    >
                      <X className="size-3.5" />
                    </Button>
                  </li>
                ))}
              </ul>
              <DialogFooter>
                <Button
                  className="w-full bg-destructive text-destructive-foreground hover:bg-destructive/85"
                  onClick={handleDeleteCustomer}
                >
                  ביטול
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
