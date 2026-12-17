import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, errMsg } from '../lib/api';
import type { Named } from '../lib/types';
import { btnPrimary, inputCls } from '../lib/ui';
import { Icon } from '../components/Icon';
import { PageHeader } from '../components/ui';

function Panel({ title, endpoint, noun }: { title: string; endpoint: 'categories' | 'brands'; noun: string }) {
  const qc = useQueryClient();
  const [name, setName] = useState('');
  const [editId, setEditId] = useState<number | null>(null);
  const [editName, setEditName] = useState('');
  const [error, setError] = useState('');

  const list = useQuery({
    queryKey: [endpoint],
    queryFn: async () => (await api.get<Named[]>(`/${endpoint}`)).data,
  });

  const refresh = () => {
    setError('');
    qc.invalidateQueries({ queryKey: [endpoint] });
  };

  const add = useMutation({
    mutationFn: () => api.post(`/${endpoint}`, { name }),
    onSuccess: () => {
      setName('');
      refresh();
    },
    onError: (e) => setError(errMsg(e)),
  });

  const save = useMutation({
    mutationFn: (id: number) => api.put(`/${endpoint}/${id}`, { name: editName }),
    onSuccess: () => {
      setEditId(null);
      refresh();
    },
    onError: (e) => setError(errMsg(e)),
  });

  const remove = useMutation({
    mutationFn: (id: number) => api.delete(`/${endpoint}/${id}`),
    onSuccess: refresh,
    onError: (e) => setError(errMsg(e)),
  });

  return (
    <section className="card p-5">
      <h2 className="font-serif text-xl font-semibold text-wine">{title}</h2>

      <form
        className="mt-4 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (name.trim()) add.mutate();
        }}
      >
        <input
          className={inputCls}
          placeholder={`New ${noun} name`}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <button className={btnPrimary} disabled={add.isPending}>
          <Icon name="plus" className="h-4 w-4" /> Add
        </button>
      </form>

      {error && <div className="mt-3 rounded-lg border border-rose bg-cream px-3 py-2 text-sm text-wine">{error}</div>}

      <ul className="mt-4 divide-y divide-rose/40">
        {list.isLoading && <li className="py-3 text-sm text-mauve">Loading...</li>}
        {list.data?.length === 0 && <li className="py-3 text-sm text-mauve">Nothing here yet.</li>}
        {list.data?.map((item) => (
          <li key={item.id} className="flex items-center justify-between gap-3 py-3">
            {editId === item.id ? (
              <>
                <input className={inputCls} value={editName} onChange={(e) => setEditName(e.target.value)} autoFocus />
                <div className="flex shrink-0 gap-1">
                  <button
                    className="rounded-lg p-2 text-wine hover:bg-cream"
                    onClick={() => save.mutate(item.id)}
                    aria-label="Save"
                  >
                    <Icon name="check" className="h-4 w-4" />
                  </button>
                  <button
                    className="rounded-lg p-2 text-mauve hover:bg-cream"
                    onClick={() => setEditId(null)}
                    aria-label="Cancel"
                  >
                    <Icon name="close" className="h-4 w-4" />
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="min-w-0">
                  <div className="truncate font-medium text-wine">{item.name}</div>
                  <div className="text-xs text-mauve">{item.products_count ?? 0} products</div>
                </div>
                <div className="flex shrink-0 gap-1">
                  <button
                    className="rounded-lg p-2 text-mauve hover:bg-cream"
                    onClick={() => {
                      setEditId(item.id);
                      setEditName(item.name);
                    }}
                    aria-label="Rename"
                  >
                    <Icon name="edit" className="h-4 w-4" />
                  </button>
                  <button
                    className="rounded-lg p-2 text-mauve hover:bg-cream"
                    onClick={() => {
                      if (window.confirm(`Delete "${item.name}"?`)) remove.mutate(item.id);
                    }}
                    aria-label="Delete"
                  >
                    <Icon name="trash" className="h-4 w-4" />
                  </button>
                </div>
              </>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function Catalog() {
  return (
    <div>
      <PageHeader
        eyebrow="Catalogue"
        title="Categories & Brands"
        subtitle="Organise your garments so they are effortless to find at the counter and online."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Categories" endpoint="categories" noun="category" />
        <Panel title="Brands" endpoint="brands" noun="brand" />
      </div>
    </div>
  );
}
