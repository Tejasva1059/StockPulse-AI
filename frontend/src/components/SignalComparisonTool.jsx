import React, { useEffect, useMemo, useState } from 'react';
import { Scale, Trophy } from 'lucide-react';

const scoreSignal = (signal) => {
  if (!signal) return -Infinity;
  const conviction = signal.conviction_score?.overall_score || 0;
  const riskBonus = signal.risk_level === 'Low' ? 2 : signal.risk_level === 'Medium' ? 1 : 0;
  return conviction * 10 + signal.confidence_score + riskBonus;
};

const SignalComparisonTool = ({ signals = [], onSelect }) => {
  const comparable = useMemo(() => signals.slice(0, 10), [signals]);
  const [leftId, setLeftId] = useState(comparable[0]?.id || '');
  const [rightId, setRightId] = useState(comparable[1]?.id || comparable[0]?.id || '');

  useEffect(() => {
    if (!comparable.length) return;
    if (!comparable.some((s) => s.id === leftId)) {
      setLeftId(comparable[0].id);
    }
    if (!comparable.some((s) => s.id === rightId)) {
      setRightId(comparable[1]?.id || comparable[0].id);
    }
  }, [comparable, leftId, rightId]);

  const left = comparable.find((s) => s.id === leftId);
  const right = comparable.find((s) => s.id === rightId);

  const winner = useMemo(() => {
    const leftScore = scoreSignal(left);
    const rightScore = scoreSignal(right);
    if (!left || !right || left.id === right.id || leftScore === rightScore) return null;
    return leftScore > rightScore ? left.id : right.id;
  }, [left, right]);

  const StatRow = ({ label, leftVal, rightVal, leftWin, rightWin }) => (
    <div className="grid grid-cols-3 gap-2 items-center text-xs">
      <span className="text-gray-500">{label}</span>
      <span className={`text-right font-medium ${leftWin ? 'text-primary' : 'text-gray-300'}`}>{leftVal}</span>
      <span className={`text-right font-medium ${rightWin ? 'text-primary' : 'text-gray-300'}`}>{rightVal}</span>
    </div>
  );

  if (comparable.length < 2) return null;

  return (
    <div className="card">
      <div className="flex items-center gap-2 mb-3">
        <Scale className="w-4 h-4 text-secondary" />
        <h3 className="font-semibold text-gray-100">Signal Comparison</h3>
      </div>

      <div className="grid grid-cols-2 gap-2 mb-3">
        <select
          value={leftId}
          onChange={(e) => setLeftId(e.target.value)}
          className="input py-2 px-2 text-sm"
        >
          {comparable.map((s) => <option key={`l-${s.id}`} value={s.id}>{s.stock_name}</option>)}
        </select>
        <select
          value={rightId}
          onChange={(e) => setRightId(e.target.value)}
          className="input py-2 px-2 text-sm"
        >
          {comparable.map((s) => <option key={`r-${s.id}`} value={s.id}>{s.stock_name}</option>)}
        </select>
      </div>

      {left && right && (
        <>
          <div className="grid grid-cols-3 gap-2 mb-3 text-xs text-gray-500">
            <span />
            <button className="text-right hover:text-gray-300" onClick={() => onSelect?.(left)}>{left.stock_symbol}</button>
            <button className="text-right hover:text-gray-300" onClick={() => onSelect?.(right)}>{right.stock_symbol}</button>
          </div>

          <div className="space-y-2">
            <StatRow
              label="Conviction"
              leftVal={`${left.conviction_score?.overall_score || 0}/10`}
              rightVal={`${right.conviction_score?.overall_score || 0}/10`}
              leftWin={(left.conviction_score?.overall_score || 0) > (right.conviction_score?.overall_score || 0)}
              rightWin={(right.conviction_score?.overall_score || 0) > (left.conviction_score?.overall_score || 0)}
            />
            <StatRow
              label="Confidence"
              leftVal={`${left.confidence_score}%`}
              rightVal={`${right.confidence_score}%`}
              leftWin={left.confidence_score > right.confidence_score}
              rightWin={right.confidence_score > left.confidence_score}
            />
            <StatRow
              label="Risk"
              leftVal={left.risk_level}
              rightVal={right.risk_level}
              leftWin={left.risk_level === 'Low' && right.risk_level !== 'Low'}
              rightWin={right.risk_level === 'Low' && left.risk_level !== 'Low'}
            />
            <StatRow
              label="Signals"
              leftVal={`${left.signal_types.length}`}
              rightVal={`${right.signal_types.length}`}
              leftWin={left.signal_types.length > right.signal_types.length}
              rightWin={right.signal_types.length > left.signal_types.length}
            />
          </div>

          {winner && (
            <div className="mt-3 rounded-lg border border-primary/30 bg-primary/10 p-2 text-xs text-primary font-medium flex items-center gap-2">
              <Trophy className="w-3.5 h-3.5" />
              Better option right now: {winner === left.id ? left.stock_name : right.stock_name}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default SignalComparisonTool;
