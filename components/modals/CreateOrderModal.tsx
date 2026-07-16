"use client";

import { ArrowRight, Check, Sparkles, X } from "lucide-react";
import { useState } from "react";

import { parseOrderText } from "@/lib/api";
import type { ParsedOrder } from "@/types/order";

const bodyNames: Record<string, string> = {
  any: "Любой",
  van: "Фургон",
  tent: "Тент",
  refrigerator: "Рефрижератор",
  isothermal: "Изотерм",
  flatbed: "Бортовой",
};

export function CreateOrderModal({ onClose }: { onClose: () => void }) {
  const [text, setText] = useState("");
  const [parsed, setParsed] = useState<ParsedOrder | null>(null);
  const [parsing, setParsing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleParse() {
    setParsing(true);
    setError(null);
    try {
      setParsed(await parseOrderText(text));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Ошибка распознавания.");
    } finally {
      setParsing(false);
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div className="create-modal" onMouseDown={(event) => event.stopPropagation()}>
        <div className="modal-header">
          <div>
            <span className="eyebrow"><Sparkles size={14} />Python parser</span>
            <h2>Опишите груз обычным текстом</h2>
            <p>Маршрут, вес, цена, кузов и дата будут извлечены сервером.</p>
          </div>
          <button onClick={onClose}><X size={21} /></button>
        </div>
        <div className="prompt-box">
          <textarea
            value={text}
            onChange={(event) => { setText(event.target.value); setParsed(null); }}
            placeholder="Например: завтра нужна Газель из Москвы в Ярославль, вес 1,5 тонны, цена 41 тысяча рублей"
          />
          <div>
            <span>Минимум 10 символов</span>
            <button disabled={text.trim().length < 10 || parsing} onClick={handleParse}>
              <Sparkles size={16} />{parsing ? "Распознаём…" : "Распознать заявку"}
            </button>
          </div>
        </div>
        {error && <p className="form-error">{error}</p>}
        {parsed && (
          <div className="parsed-result">
            <div className="parsed-title">
              <span><Check size={16} />Данные распознаны</span>
              <small>Уверенность {parsed.confidence}%</small>
            </div>
            <div className="parsed-grid">
              <label>Откуда<input defaultValue={parsed.origin_city ?? ""} /></label>
              <label>Куда<input defaultValue={parsed.destination_city ?? ""} /></label>
              <label>Вес, кг<input type="number" defaultValue={parsed.weight_kg ?? ""} /></label>
              <label>Цена, ₽<input type="number" defaultValue={parsed.price ?? ""} /></label>
              <label>Кузов<input defaultValue={bodyNames[parsed.body_type] ?? parsed.body_type} /></label>
              <label>Загрузка<input defaultValue={parsed.loading_at ? new Date(parsed.loading_at).toLocaleString("ru-RU") : ""} /></label>
            </div>
          </div>
        )}
        <div className="modal-footer">
          <span>Поля можно проверить и исправить перед публикацией</span>
          <button disabled={!parsed}>Продолжить <ArrowRight size={17} /></button>
        </div>
      </div>
    </div>
  );
}
