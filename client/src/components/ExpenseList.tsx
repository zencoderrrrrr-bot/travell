import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { PlusCircle, ShoppingBag, Truck, Home, Ticket, DollarSign } from "lucide-react";
import type { Expense, TripMember, User } from "@shared/schema";
import { format } from "date-fns";

interface ExpenseListProps {
  tripId: string;
  expenses: Expense[];
  members: (TripMember & { user: User })[];
}

const categoryIcons: Record<string, any> = {
  food: ShoppingBag,
  transport: Truck,
  accommodation: Home,
  activities: Ticket,
  other: DollarSign,
};

export function ExpenseList({ tripId, expenses, members }: ExpenseListProps) {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const categories = ["food", "transport", "accommodation", "activities", "other"];
  const filteredExpenses = selectedCategory
    ? expenses.filter((e) => e.category === selectedCategory)
    : expenses;

  const totalByCategory = categories.reduce((acc, cat) => {
    acc[cat] = expenses
      .filter((e) => e.category === cat)
      .reduce((sum, e) => sum + parseFloat(e.amount), 0);
    return acc;
  }, {} as Record<string, number>);

  const totalExpenses = expenses.reduce((sum, e) => sum + parseFloat(e.amount), 0);
  const perPersonShare = members.length > 0 ? totalExpenses / members.length : 0;

  const getUserName = (userId: string) => {
    const member = members.find((m) => m.userId === userId);
    return member?.user?.name || "Unknown";
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold">Expenses</h2>
        <Button data-testid="button-add-expense">
          <PlusCircle className="h-4 w-4 mr-2" />
          Add Expense
        </Button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        {categories.map((cat) => {
          const Icon = categoryIcons[cat];
          const amount = totalByCategory[cat];
          return (
            <Card
              key={cat}
              className={`cursor-pointer hover-elevate transition-all ${
                selectedCategory === cat ? "ring-2 ring-primary" : ""
              }`}
              onClick={() => setSelectedCategory(selectedCategory === cat ? null : cat)}
              data-testid={`filter-category-${cat}`}
            >
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Icon className="h-4 w-4 text-primary" />
                  <span className="text-sm font-medium capitalize">{cat}</span>
                </div>
                <p className="text-lg font-bold">₹{amount.toFixed(0)}</p>
                <p className="text-xs text-muted-foreground">
                  {expenses.filter((e) => e.category === cat).length} items
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-muted-foreground mb-1">Total Expenses</p>
            <p className="text-3xl font-bold">₹{totalExpenses.toFixed(2)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-muted-foreground mb-1">Per Person</p>
            <p className="text-3xl font-bold">₹{perPersonShare.toFixed(2)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-muted-foreground mb-1">Total Items</p>
            <p className="text-3xl font-bold">{expenses.length}</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>
            {selectedCategory ? (
              <span className="capitalize">{selectedCategory} Expenses</span>
            ) : (
              "All Expenses"
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {filteredExpenses.length === 0 ? (
            <div className="text-center py-12">
              <DollarSign className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">No expenses in this category</p>
            </div>
          ) : (
            <Accordion type="single" collapsible className="space-y-2">
              {filteredExpenses.map((expense) => {
                const Icon = categoryIcons[expense.category];
                return (
                  <AccordionItem
                    key={expense.id}
                    value={expense.id}
                    className="border rounded-lg px-4"
                    data-testid={`expense-item-${expense.id}`}
                  >
                    <AccordionTrigger className="hover:no-underline">
                      <div className="flex items-center justify-between w-full pr-4">
                        <div className="flex items-center gap-3">
                          <Icon className="h-5 w-5 text-primary" />
                          <div className="text-left">
                            <p className="font-semibold">{expense.description}</p>
                            <p className="text-sm text-muted-foreground">
                              Paid by {getUserName(expense.paidByUserId)} • {format(new Date(expense.date), "MMM d, yyyy")}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-lg">₹{parseFloat(expense.amount).toFixed(2)}</p>
                          <Badge variant="secondary" className="capitalize">
                            {expense.paymentMode}
                          </Badge>
                        </div>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="pt-4">
                      <div className="space-y-3">
                        <div>
                          <p className="text-sm font-medium mb-2">Split Details</p>
                          <div className="bg-muted rounded-lg p-3 space-y-2">
                            {members.map((member) => (
                              <div key={member.id} className="flex items-center justify-between">
                                <span className="text-sm">{member.user.name}</span>
                                <span className="font-semibold">
                                  ₹{(parseFloat(expense.amount) / members.length).toFixed(2)}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                );
              })}
            </Accordion>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
