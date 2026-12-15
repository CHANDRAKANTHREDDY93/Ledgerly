import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { BookOpen } from 'lucide-react';
import client from '../../api/client';
import { getAccounts } from '../../api/accounts';

interface Account {
    id: number;
    name: string;
}

export function StatementPage() {
  const { data: accounts = []  }  = useQuery<Account[]>({ queryKey: ['accounts'], queryFn: getAccounts });
  const [id, setId] = useState<number>();
  const { data = [], isLoading } = useQuery<any[]>({
    queryKey: ['statement', id], enabled: !!id,
    queryFn: () => client.get(`/api/ledger/accounts/${id}/statement`).then(r => r.data),
  });
  return (
    <div className="p-6 space-y-4">
      <h1 className="text-2xl font-bold flex items-center gap-2"><BookOpen /> Statement</h1>
      <select className="border rounded-lg px-3 py-2" onChange={e => setId(+e.target.value)}>
        <option value="">Select account</option>
        {accounts?.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
      </select>
      {isLoading && <p>Loading…</p>}
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow overflow-hidden">
        <table className="w-full text-sm"><tbody>
          {data.map(e => (
            <tr key={e.id} className="border-t">
              <td className="px-4 py-3">{new Date(e.createdAt).toLocaleDateString()}</td>
              <td className={e.direction === 'CREDIT' ? 'text-green-600' : 'text-red-600'}>{e.direction}</td>
              <td className="px-4 py-3 text-right font-semibold">${e.amount}</td>
            </tr>))}
        </tbody></table>
      </div>
    </div>
  );
}
