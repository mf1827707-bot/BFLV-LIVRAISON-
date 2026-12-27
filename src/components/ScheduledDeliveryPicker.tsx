import React, { useState, useEffect } from 'react';
import { Calendar, Clock, Sparkles, CheckCircle2, Zap, AlertCircle, Cake, PartyPopper, Briefcase, Gift } from 'lucide-react';
import { OrderScheduledTiming, ScheduledTimingType } from '../types';

interface ScheduledDeliveryPickerProps {
  isScheduled: boolean;
  onToggleScheduled: (enabled: boolean) => void;
  scheduledTiming?: OrderScheduledTiming;
  onChangeScheduledTiming: (timing: OrderScheduledTiming) => void;
}

const OCCASIONS = [
  { id: 'Anniversaire 🎂', label: 'Anniversaire 🎂', icon: Cake, desc: 'Gâteaux, cadeaux & surprises' },
  { id: 'Repas festif 🎉', label: 'Repas festif 🎉', icon: PartyPopper, desc: 'Déjeuners & dîners planifiés' },
  { id: 'Événement / Pro 💼', label: 'Événement Pro 💼', icon: Briefcase, desc: 'Réunions, séminaires, pauses' },
  { id: 'Cadeau surprise 🎁', label: 'Cadeau surprise 🎁', icon: Gift, desc: 'Livraison programmée pour un proche' },
  { id: 'Standard 📦', label: 'Commande planifiée 📦', icon: Calendar, desc: 'Courses & articles à recevoir plus tard' },
];

export const ScheduledDeliveryPicker: React.FC<ScheduledDeliveryPickerProps> = ({
  isScheduled,
  onToggleScheduled,
  scheduledTiming,
  onChangeScheduledTiming,
}) => {
  // Generate dynamic date strings
  const todayDate = new Date();
  const tomorrowDate = new Date(Date.now() + 24 * 60 * 60 * 1000);
  const formattedToday = todayDate.toISOString().split('T')[0];
  const formattedTomorrow = tomorrowDate.toISOString().split('T')[0];

  const defaultTwoHoursLater = () => {
    const d = new Date(Date.now() + 2 * 60 * 60 * 1000);
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  };

  const [timingType, setTimingType] = useState<ScheduledTimingType>(
    scheduledTiming?.type || 'in_2_hours'
  );
  const [selectedDate, setSelectedDate] = useState<string>(
    scheduledTiming?.scheduledDate || formattedToday
  );
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string>(
    scheduledTiming?.scheduledTimeSlot || defaultTwoHoursLater()
  );
  const [occasion, setOccasion] = useState<string>(
    scheduledTiming?.occasion || 'Standard 📦'
  );
  const [timingNotes, setTimingNotes] = useState<string>(
    scheduledTiming?.notes || ''
  );

  // Sync back to parent
  useEffect(() => {
    if (!isScheduled) return;

    let displayLabel = 'Livraison programmée';
    if (timingType === 'in_2_hours') {
      displayLabel = `Aujourd’hui dans 2 heures (${selectedTimeSlot})`;
    } else if (timingType === 'today_later') {
      displayLabel = `Aujourd’hui à ${selectedTimeSlot}`;
    } else if (timingType === 'tomorrow') {
      displayLabel = `Demain à ${selectedTimeSlot}`;
    } else if (timingType === 'custom_date') {
      const dateObj = new Date(selectedDate);
      const options: Intl.DateTimeFormatOptions = { weekday: 'short', day: 'numeric', month: 'short' };
      const formattedLocaleDate = isNaN(dateObj.getTime()) ? selectedDate : dateObj.toLocaleDateString('fr-FR', options);
      displayLabel = `${formattedLocaleDate} à ${selectedTimeSlot}`;
    }

    onChangeScheduledTiming({
      type: timingType,
      scheduledDate: selectedDate,
      scheduledTimeSlot: selectedTimeSlot,
      displayLabel,
      occasion,
      notes: timingNotes,
    });
  }, [isScheduled, timingType, selectedDate, selectedTimeSlot, occasion, timingNotes]);

  const selectPreset = (type: ScheduledTimingType, date: string, slot: string) => {
    setTimingType(type);
    setSelectedDate(date);
    setSelectedTimeSlot(slot);
  };

  return (
    <div className="rounded-3xl border border-indigo-200/90 bg-gradient-to-br from-indigo-50/70 via-white to-blue-50/40 p-4 sm:p-5 shadow-sm transition-all">
      {/* Header Toggle */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-600 to-blue-600 text-white flex items-center justify-center shadow-md shadow-indigo-500/20 flex-shrink-0">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-black text-slate-900">
                Livraison Programmée à l’Avance
              </h3>
              <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 border border-indigo-200">
                Planification BFLV
              </span>
            </div>
            <p className="text-xs text-slate-600">
              Idéal pour les gâteaux d’anniversaire, repas festifs, événements, cadeaux et commandes professionnelles.
            </p>
          </div>
        </div>

        {/* Toggle Switch */}
        <label className="relative inline-flex items-center cursor-pointer flex-shrink-0">
          <input
            type="checkbox"
            checked={isScheduled}
            onChange={(e) => {
              const checked = e.target.checked;
              onToggleScheduled(checked);
            }}
            className="sr-only peer"
          />
          <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
        </label>
      </div>

      {/* Expanded Scheduling Interface */}
      {isScheduled && (
        <div className="mt-4 pt-4 border-t border-indigo-200/80 space-y-4">
          {/* Informational banner */}
          <div className="p-3 rounded-2xl bg-indigo-100/60 border border-indigo-200 text-xs text-indigo-950 flex items-start gap-2.5">
            <Sparkles className="w-4 h-4 text-indigo-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">
                L'entreprise reçoit la commande à l'avance et BFLV planifie le livreur au créneau exact.
              </p>
              <p className="text-[11px] text-indigo-800 mt-0.5">
                Vous recevez des rappels de statut et pouvez suivre l'expédition dès son départ.
              </p>
            </div>
          </div>

          {/* Timing Preset Buttons */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-2">
              Choisissez votre créneau de livraison
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {/* Option 1: Dans 2 heures */}
              <button
                type="button"
                onClick={() => selectPreset('in_2_hours', formattedToday, defaultTwoHoursLater())}
                className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                  timingType === 'in_2_hours'
                    ? 'border-indigo-600 bg-indigo-600 text-white shadow-md'
                    : 'border-slate-200 bg-white text-slate-800 hover:border-indigo-300'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <Clock className={`w-4 h-4 ${timingType === 'in_2_hours' ? 'text-white' : 'text-indigo-600'}`} />
                  {timingType === 'in_2_hours' && <CheckCircle2 className="w-3.5 h-3.5 text-white" />}
                </div>
                <p className="text-xs font-black">Dans 2 heures</p>
                <p className={`text-[10px] ${timingType === 'in_2_hours' ? 'text-indigo-100' : 'text-slate-500'}`}>
                  Vers {defaultTwoHoursLater()}
                </p>
              </button>

              {/* Option 2: Aujourd'hui plus tard */}
              <button
                type="button"
                onClick={() => selectPreset('today_later', formattedToday, '16:30')}
                className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                  timingType === 'today_later'
                    ? 'border-indigo-600 bg-indigo-600 text-white shadow-md'
                    : 'border-slate-200 bg-white text-slate-800 hover:border-indigo-300'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <Calendar className={`w-4 h-4 ${timingType === 'today_later' ? 'text-white' : 'text-indigo-600'}`} />
                  {timingType === 'today_later' && <CheckCircle2 className="w-3.5 h-3.5 text-white" />}
                </div>
                <p className="text-xs font-black">Aujourd'hui</p>
                <p className={`text-[10px] ${timingType === 'today_later' ? 'text-indigo-100' : 'text-slate-500'}`}>
                  Heure au choix
                </p>
              </button>

              {/* Option 3: Demain */}
              <button
                type="button"
                onClick={() => selectPreset('tomorrow', formattedTomorrow, '10:00')}
                className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                  timingType === 'tomorrow'
                    ? 'border-indigo-600 bg-indigo-600 text-white shadow-md'
                    : 'border-slate-200 bg-white text-slate-800 hover:border-indigo-300'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <Calendar className={`w-4 h-4 ${timingType === 'tomorrow' ? 'text-white' : 'text-indigo-600'}`} />
                  {timingType === 'tomorrow' && <CheckCircle2 className="w-3.5 h-3.5 text-white" />}
                </div>
                <p className="text-xs font-black">Demain</p>
                <p className={`text-[10px] ${timingType === 'tomorrow' ? 'text-indigo-100' : 'text-slate-500'}`}>
                  Ex: 10h00, 14h, 18h
                </p>
              </button>

              {/* Option 4: Date sur mesure */}
              <button
                type="button"
                onClick={() => setTimingType('custom_date')}
                className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                  timingType === 'custom_date'
                    ? 'border-indigo-600 bg-indigo-600 text-white shadow-md'
                    : 'border-slate-200 bg-white text-slate-800 hover:border-indigo-300'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <Sparkles className={`w-4 h-4 ${timingType === 'custom_date' ? 'text-white' : 'text-indigo-600'}`} />
                  {timingType === 'custom_date' && <CheckCircle2 className="w-3.5 h-3.5 text-white" />}
                </div>
                <p className="text-xs font-black">Date précise</p>
                <p className={`text-[10px] ${timingType === 'custom_date' ? 'text-indigo-100' : 'text-slate-500'}`}>
                  Vendredi, Samedi...
                </p>
              </button>
            </div>
          </div>

          {/* Time & Date Pickers */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-white rounded-2xl border border-indigo-100">
            {timingType === 'custom_date' && (
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Sélectionnez le jour de livraison
                </label>
                <input
                  type="date"
                  min={formattedToday}
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:ring-2 focus:ring-indigo-400"
                />
              </div>
            )}

            <div className={timingType === 'custom_date' ? '' : 'sm:col-span-2'}>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                Heure ou créneau souhaité
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="time"
                  value={selectedTimeSlot}
                  onChange={(e) => setSelectedTimeSlot(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:ring-2 focus:ring-indigo-400"
                />
                {/* Quick hour shortcuts */}
                <div className="flex items-center gap-1">
                  {['10:00', '12:30', '16:00', '19:00'].map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setSelectedTimeSlot(slot)}
                      className={`px-2 py-1 rounded-lg text-[10px] font-bold cursor-pointer transition-all ${
                        selectedTimeSlot === slot
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-indigo-50'
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Occasion / Event Selector */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Type d'occasion ou d'événement (aide l'artisan / restaurateur)
            </label>
            <div className="flex flex-wrap gap-1.5">
              {OCCASIONS.map((occ) => {
                const isSelected = occasion === occ.id;
                return (
                  <button
                    key={occ.id}
                    type="button"
                    onClick={() => setOccasion(occ.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-indigo-600 text-white shadow-xs'
                        : 'bg-white text-slate-700 border border-slate-200 hover:border-indigo-300'
                    }`}
                  >
                    {occ.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Additional Planning Notes */}
          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">
              Instructions de planification pour l'entreprise et le livreur BFLV (Optionnel)
            </label>
            <input
              type="text"
              placeholder="Ex : « Gâteau d'anniversaire à livrer impérativement avant 16h30 pour la fête des enfants »"
              value={timingNotes}
              onChange={(e) => setTimingNotes(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:ring-2 focus:ring-indigo-400"
            />
          </div>
        </div>
      )}
    </div>
  );
};
