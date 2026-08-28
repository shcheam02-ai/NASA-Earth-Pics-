import React, { useState, useRef, useEffect } from 'react';
import { LogMessage } from '../types';
import { soundFx } from '../utils/audio';

interface TerminalLogsProps {
  logs: LogMessage[];
  onCommandSubmit: (cmd: string) => void;
}

export const TerminalLogs: React.FC<TerminalLogsProps> = ({ logs, onCommandSubmit }) => {
  const [inputVal, setInputVal] = useState('');
  const [isCollapsed, setIsCollapsed] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current && !isCollapsed) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs, isCollapsed]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputVal.trim()) return;
    soundFx.playClick();
    onCommandSubmit(inputVal.trim());
    setInputVal('');
  };

  const getTypeColor = (type: LogMessage['type']) => {
    switch (type) {
      case 'WARN':
        return 'text-[#FF0055] font-semibold';
      case 'SYSTEM':
        return 'text-[#00dbe9] opacity-75';
      case 'NET':
        return 'text-[#7df4ff] opacity-80';
      case 'DATA':
        return 'text-[#dbfcff] opacity-85';
      case 'SAT':
        return 'text-[#72ff70] font-semibold';
      case 'CMD':
      default:
        return 'text-[#00f0ff]';
    }
  };

  const latestLog = logs[logs.length - 1];

  if (isCollapsed) {
    return (
      <div
        id="terminal-event-log-collapsed"
        className="h-8 border-t border-[#00f0ff]/30 bg-[#10131a]/95 px-3 py-1 flex items-center justify-between font-mono text-[11px] relative z-20"
      >
        <div className="flex items-center gap-2 overflow-hidden truncate mr-2">
          <span className="text-[#00dbe9] font-bold shrink-0">LOGS:</span>
          {latestLog ? (
            <span className="truncate text-[#b9cacb]">
              <span className={getTypeColor(latestLog.type)}>[{latestLog.type}]</span> {latestLog.text}
            </span>
          ) : (
            <span className="text-[#00f0ff]/40">[AWAITING EVENTS]</span>
          )}
        </div>
        <button
          onClick={() => {
            soundFx.playClick();
            setIsCollapsed(false);
          }}
          className="text-[#00f0ff] hover:text-[#7df4ff] hover:bg-[#00f0ff]/20 px-2 py-0.5 rounded border border-[#00f0ff]/30 shrink-0 text-[10px] cursor-pointer"
        >
          ▲ EXPAND TERMINAL
        </button>
      </div>
    );
  }

  return (
    <div id="terminal-event-log" className="h-32 border-t border-[#00f0ff]/30 bg-[#10131a]/95 p-2.5 flex flex-col font-mono text-[12px] leading-relaxed relative z-20 transition-all duration-200">
      {/* Terminal Title & Collapse Toggle Bar */}
      <div className="flex justify-between items-center pb-1 mb-1 border-b border-[#00f0ff]/15">
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-[#00f0ff] animate-pulse" />
          <span className="text-[10px] text-[#00f0ff] font-bold tracking-widest uppercase">
            EVENT_LOG // TELEMETRY STREAM
          </span>
        </div>
        <button
          onClick={() => {
            soundFx.playClick();
            setIsCollapsed(true);
          }}
          title="Minimize Event Log to expand globe"
          className="text-[9px] text-[#00f0ff]/60 hover:text-[#7df4ff] hover:bg-[#00f0ff]/15 px-1.5 py-0.5 rounded border border-[#00f0ff]/20 cursor-pointer"
        >
          ▼ MINIMIZE
        </button>
      </div>

      {/* Scrollable Log Lines */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto space-y-0.5 pr-1">
        {logs.map(log => (
          <div key={log.id} className="flex items-start gap-1 text-[11px] md:text-[12px]">
            <span className={getTypeColor(log.type)}>
              [{log.type}]
            </span>
            <span className="text-[#b9cacb] flex-1">
              {log.text}
            </span>
            <span className="text-[10px] text-[#00f0ff]/30 font-mono hidden sm:inline">
              {log.timestamp}
            </span>
          </div>
        ))}
      </div>

      {/* Command prompt input line */}
      <form onSubmit={handleSubmit} className="mt-1 flex items-center gap-1.5 border-t border-[#00f0ff]/20 pt-1">
        <span className="text-[#00f0ff] font-bold text-xs select-none">
          [CMD]&gt;
        </span>
        <input
          type="text"
          value={inputVal}
          onChange={(e) => setInputVal(e.target.value)}
          placeholder="Type command (e.g. 'scan', 'canyon', 'coords 36 -112', 'help')..."
          className="flex-1 bg-transparent text-[#7df4ff] placeholder:text-[#00f0ff]/30 border-none outline-none text-xs font-mono py-0.5 focus:ring-0"
        />
        <button
          type="submit"
          className="text-[10px] px-2 py-0.5 text-[#00f0ff] border border-[#00f0ff]/30 hover:bg-[#00f0ff]/20 rounded transition-colors cursor-pointer"
        >
          EXEC
        </button>
      </form>
    </div>
  );
};
