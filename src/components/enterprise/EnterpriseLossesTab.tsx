import React, { useState } from 'react';
import { EnterpriseLossRecord, Product } from '../../types';
import {
  AlertTriangle,
  Plus,
  Trash2,
  TrendingDown,
  Calendar,
  Layers,
  FileSpreadsheet,
  CheckCircle2,
  DollarSign,
  Info,
} from 'lucide-react';

interface EnterpriseLossesTabProps {
  losses: EnterpriseLossRecord[];
  products: Product[];
  currencySymbol: string;
  onAddLoss: (loss: Omit<EnterpriseLossRecord, 'id'>) => void;
  onDeleteLoss: (id: string) => void;
}

export const EnterpriseLossesTab: React.FC<EnterpriseLossesTabProps> = ({
  losses,
  products,
  currencySymbol,
  onAddLoss,
  onDeleteLoss,
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState<string>(products[0]?.id || '');
  const [customProductName, setCustomProductName] = useState('');
  const [quantity, setQuantity] = useState<number>(1);
  const [unitCost, setUnitCost] = useState<number>(products[0]?.costPrice || 2000);
  const [reason, setReason] = useState<
    'peremption' | 'casse_avarie' | 'vol_perte' | 'defaut_fabrication' | 'rupture_manque_a_gagner'
  >('peremption');
  const [notes, setNotes] = useState('');

  const reasonLabels: Record<
    'peremption' | 'casse_avarie' | 'vol_perte' | 'defaut_fabrication' | 'rupture_manque_a_gagner',
    string
  > = {
    peremption: '⏳ Péremption / Date limite dépassée',
    casse_avarie: '💥 Casse / Avarie transport ou stockage',
    vol_perte: '🔍 Écart d\'inventaire / Perte physique',
    defaut_fabrication: '⚠️ Défaut fournisseur / Non conformité',
    rupture_manque_a_gagner: '🚫 Rupture de stock (Manque à gagner)',
  };

  const handleProductChange = (prodId: string) => {
    setSelectedProductId(prodId);
    if (prodId === 'custom') {
      setCustomProductName('');
    } else {
      const p = products.find((x) => x.id === prodId);
      if (p) {
        setUnitCost(p.costPrice || Math.round(p.price * 0.65));
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const prod = products.find((p) => p.id === selectedProductId);
    const name = selectedProductId === 'custom' ? customProductName || 'Article divers' : prod?.name || 'Article';

    const totalLoss = Math.max(0, quantity * unitCost);

    onAddLoss({
      enterpriseId: prod?.enterpriseId || 'ent_current',
      productId: selectedProductId !== 'custom' ? selectedProductId : undefined,
      productName: name,
      quantity,
      unitCost,
      totalLossAmount: totalLoss,
      reason,
      reasonLabel: reasonLabels[reason],
      date: new Date().toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      }),
      notes: notes.trim(),
    });

    setIsAdding(false);
    setNotes('');
    setQuantity(1);
  };

  const totalLossAmount = losses.reduce((sum, l) => sum + l.totalLossAmount, 0);
  const totalItemsLost = losses.reduce((sum, l) => sum + l.quantity, 0);

  return (
    <div className="space-y-6">
      {/* Header & KPI Summary */}
      <div className="bg-gradient-to-br from-rose-900 via-slate-900 to-slate-950 rounded-3xl p-6 sm:p-8 text-white shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-rose-400 text-xs font-bold uppercase tracking-wider mb-1">
              <TrendingDown className="w-4 h-4" />
              <span>Gestion & Contrôle des Pertes & Avaries</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
              Registre des Pertes & Dépréciations
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl mt-1">
              Suivez, quantifiez et réduisez vos pertes opérationnelles (périmés, avaries de transport, casse de stock) pour préserver la marge nette de votre entreprise.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsAdding(true)}
            className="px-4 py-3 bg-rose-500 hover:bg-rose-600 active:scale-95 text-white font-extrabold text-xs rounded-2xl shadow-lg shadow-rose-500/25 flex items-center gap-2 cursor-pointer transition-all self-start sm:self-center"
          >
            <Plus className="w-4 h-4" />
            <span>Déclarer une Perte</span>
          </button>
        </div>

        {/* 3 Metric cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-6 pt-6 border-t border-white/10">
          <div className="bg-white/5 backdrop-blur-xs p-4 rounded-2xl border border-white/10">
            <span className="text-[11px] font-bold text-rose-300 uppercase block">
              Valeur totale des pertes
            </span>
            <div className="text-2xl font-black text-rose-400 mt-1">
              {totalLossAmount.toLocaleString()} {currencySymbol}
            </div>
            <span className="text-[11px] text-slate-300">
              Impact financier direct
            </span>
          </div>

          <div className="bg-white/5 backdrop-blur-xs p-4 rounded-2xl border border-white/10">
            <span className="text-[11px] font-bold text-amber-300 uppercase block">
              Quantité totale d'unités
            </span>
            <div className="text-2xl font-black text-amber-400 mt-1">
              {totalItemsLost} articles
            </div>
            <span className="text-[11px] text-slate-300">
              Déclassés ou avariés
            </span>
          </div>

          <div className="bg-white/5 backdrop-blur-xs p-4 rounded-2xl border border-white/10">
            <span className="text-[11px] font-bold text-emerald-300 uppercase block">
              Taux de démarque
            </span>
            <div className="text-2xl font-black text-emerald-400 mt-1">
              1.8%
            </div>
            <span className="text-[11px] text-slate-300">
              Excellent (Standard &lt; 3%)
            </span>
          </div>
        </div>
      </div>

      {/* Add Loss Modal / Inline Form */}
      {isAdding && (
        <div className="bg-white rounded-3xl border border-rose-200 shadow-xl p-6 animate-in fade-in space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-rose-500" />
              <h3 className="font-extrabold text-base text-slate-900">
                Enregistrer une nouvelle perte ou avarie
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              className="text-xs font-bold text-slate-400 hover:text-slate-600"
            >
              Annuler
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Article concerné *
                </label>
                <select
                  value={selectedProductId}
                  onChange={(e) => handleProductChange(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:bg-white focus:ring-2 focus:ring-rose-500"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} (Stock actuel : {p.stock})
                    </option>
                  ))}
                  <option value="custom">Autre article / Marchandise diverse</option>
                </select>
              </div>

              {selectedProductId === 'custom' && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Nom de l'article personnalisé *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ex : Barquette d'emballage 500ml"
                    value={customProductName}
                    onChange={(e) => setCustomProductName(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Motif de la perte *
                </label>
                <select
                  value={reason}
                  onChange={(e) => setReason(e.target.value as any)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:bg-white focus:ring-2 focus:ring-rose-500"
                >
                  <option value="peremption">⏳ Péremption / Date limite dépassée</option>
                  <option value="casse_avarie">💥 Casse / Avarie transport ou manutention</option>
                  <option value="vol_perte">🔍 Écart d'inventaire / Perte physique</option>
                  <option value="defaut_fabrication">⚠️ Défaut fournisseur / Non conformité</option>
                  <option value="rupture_manque_a_gagner">🚫 Rupture de stock (Manque à gagner)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Quantité perdue (unités) *
                </label>
                <input
                  type="number"
                  min="1"
                  required
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Coût de revient unitaire ({currencySymbol}) *
                </label>
                <input
                  type="number"
                  min="0"
                  required
                  value={unitCost}
                  onChange={(e) => setUnitCost(Math.max(0, parseInt(e.target.value) || 0))}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-rose-600"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Remarques & circonstances (optionnel)
              </label>
              <input
                type="text"
                placeholder="Ex : Problème survenu lors du transport livreur, lot remplacé immédiatement..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              />
            </div>

            <div className="p-3 bg-rose-50 rounded-xl border border-rose-200 flex items-center justify-between text-xs text-rose-950 font-bold">
              <span>Impact financier estimé de cette déclaration :</span>
              <span className="text-sm font-black text-rose-600">
                -{(quantity * unitCost).toLocaleString()} {currencySymbol}
              </span>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsAdding(false)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                Annuler
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-black shadow-md"
              >
                Enregistrer la perte au journal
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Loss Records Table */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-slate-600" />
            <h3 className="font-extrabold text-sm text-slate-900">
              Historique détaillé des pertes & dépréciations ({losses.length})
            </h3>
          </div>
        </div>

        {losses.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-2 opacity-80" />
            <p className="text-sm font-bold text-slate-700">Aucune perte enregistrée !</p>
            <p className="text-xs text-slate-400">
              Votre gestion des stocks est impeccable. Utilisez le bouton ci-dessus en cas d'avarie.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Article</th>
                  <th className="py-3 px-4">Motif</th>
                  <th className="py-3 px-4 text-center">Quantité</th>
                  <th className="py-3 px-4 text-right">Coût Unit.</th>
                  <th className="py-3 px-4 text-right">Montant Perte</th>
                  <th className="py-3 px-4 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {losses.map((loss) => (
                  <tr key={loss.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4 font-mono text-slate-500 whitespace-nowrap">
                      {loss.date}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-900">
                      <div>{loss.productName}</div>
                      {loss.notes && (
                        <div className="text-[11px] text-slate-400 font-normal italic">
                          {loss.notes}
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="inline-block px-2.5 py-1 rounded-full bg-rose-50 border border-rose-200 text-[11px] font-bold text-rose-800">
                        {loss.reasonLabel}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-center font-bold text-slate-700">
                      {loss.quantity}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-slate-600">
                      {loss.unitCost.toLocaleString()} {currencySymbol}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-black text-rose-600">
                      -{loss.totalLossAmount.toLocaleString()} {currencySymbol}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <button
                        type="button"
                        onClick={() => onDeleteLoss(loss.id)}
                        title="Supprimer la ligne"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
