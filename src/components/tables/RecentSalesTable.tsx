import { Sale } from "@/types";
import { formatCurrency, formatDateTime } from "@/lib/formatters";

interface Props {
  sales: Sale[];
  limit?: number;
}

export const RecentSalesTable = ({ sales, limit = 5 }: Props) => (
  <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
    <div className="border-b border-slate-100 px-5 py-4">
      <p className="text-sm font-semibold text-slate-900">Dernières ventes</p>
      <p className="text-xs text-slate-500">
        Les {limit} transactions les plus récentes
      </p>
    </div>
    <table className="w-full text-left text-sm">
      <thead>
        <tr className="bg-slate-50 text-xs uppercase text-slate-500">
          <th className="px-5 py-3">Date</th>
          <th className="px-5 py-3">Montant</th>
          <th className="px-5 py-3">Vendeur</th>
          <th className="px-5 py-3">Boutique</th>
        </tr>
      </thead>
      <tbody>
        {sales.slice(0, limit).map((sale) => (
          <tr key={sale.id} className="border-t border-slate-100 text-slate-700">
            <td className="px-5 py-3">{formatDateTime(sale.date)}</td>
            <td className="px-5 py-3 font-semibold text-slate-900">
              {formatCurrency(sale.amountTTC)}
            </td>
            <td className="px-5 py-3">{sale.seller}</td>
            <td className="px-5 py-3">{sale.boutique}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

