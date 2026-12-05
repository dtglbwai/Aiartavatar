import React, { useState } from 'react';
import { 
  Database, 
  FileSpreadsheet, 
  FileCode, 
  ArrowRightLeft, 
  Copy, 
  Check, 
  Sparkles,
  AlertCircle
} from 'lucide-react';

interface DevPikDataToolsProps {
  onCopy: (text: string, key: string) => void;
  copiedKey: string | null;
}

export const DevPikDataTools: React.FC<DevPikDataToolsProps> = ({ onCopy, copiedKey }) => {
  const [activeTab, setActiveTab] = useState<'ts' | 'csv' | 'yaml' | 'xml'>('ts');

  // --- 1. JSON to TypeScript Interface ---
  const sampleJSON = `{\n  "id": "prod_8829",\n  "title": "Ergonomic Mechanical Keyboard",\n  "price": 149.99,\n  "inStock": true,\n  "tags": ["hardware", "productivity"],\n  "specs": {\n    "switchType": "Tactile Quiet",\n    "connectivity": "USB-C / Bluetooth 5.2"\n  }\n}`;
  const [jsonForTs, setJsonForTs] = useState(sampleJSON);
  const [tsOutput, setTsOutput] = useState('');

  const generateTsInterfaces = () => {
    try {
      const obj = JSON.parse(jsonForTs);
      const interfaces: string[] = [];

      const parseObject = (o: any, name: string): string => {
        let res = `export interface ${name} {\n`;
        for (const key of Object.keys(o)) {
          const val = o[key];
          let typeStr = 'any';
          if (typeof val === 'string') typeStr = 'string';
          else if (typeof val === 'number') typeStr = 'number';
          else if (typeof val === 'boolean') typeStr = 'boolean';
          else if (Array.isArray(val)) {
            const elType = val.length > 0 ? typeof val[0] : 'any';
            typeStr = `${elType}[]`;
          } else if (val && typeof val === 'object') {
            const subName = key.charAt(0).toUpperCase() + key.slice(1);
            parseObject(val, subName);
            typeStr = subName;
          }
          res += `  ${key}: ${typeStr};\n`;
        }
        res += `}\n`;
        interfaces.unshift(res);
        return name;
      };

      parseObject(obj, 'RootObject');
      setTsOutput(interfaces.join('\n'));
    } catch {
      setTsOutput('// Invalid JSON provided');
    }
  };

  // --- 2. JSON to CSV ---
  const sampleJsonList = `[\n  {"name": "TrueArtAvatar DevKit", "module": "Engineering", "tools": 55},\n  {"name": "TrueArtAvatar Studio", "module": "MediaOps", "tools": 12}\n]`;
  const [jsonForCsv, setJsonForCsv] = useState(sampleJsonList);
  const [csvOutput, setCsvOutput] = useState('');

  const convertJsonToCsv = () => {
    try {
      const arr = JSON.parse(jsonForCsv);
      if (!Array.isArray(arr) || arr.length === 0) {
        setCsvOutput('JSON must be an array of objects.');
        return;
      }
      const headers = Object.keys(arr[0]);
      const csvRows = [headers.join(',')];
      for (const item of arr) {
        const row = headers.map(h => JSON.stringify(item[h] ?? ''));
        csvRows.push(row.join(','));
      }
      setCsvOutput(csvRows.join('\n'));
    } catch {
      setCsvOutput('Error parsing JSON for CSV conversion');
    }
  };

  // --- 3. JSON to YAML ---
  const [jsonForYaml, setJsonForYaml] = useState(`{\n  "version": "1.0",\n  "services": {\n    "web": {\n      "port": 3000,\n      "env": "production"\n    }\n  }\n}`);
  const [yamlOutput, setYamlOutput] = useState('');

  const convertJsonToYaml = () => {
    try {
      const obj = JSON.parse(jsonForYaml);
      const toYaml = (data: any, indent = 0): string => {
        let str = '';
        const spaces = '  '.repeat(indent);
        for (const [k, v] of Object.entries(data)) {
          if (v && typeof v === 'object' && !Array.isArray(v)) {
            str += `${spaces}${k}:\n${toYaml(v, indent + 1)}`;
          } else {
            str += `${spaces}${k}: ${JSON.stringify(v)}\n`;
          }
        }
        return str;
      };
      setYamlOutput(toYaml(obj));
    } catch {
      setYamlOutput('# Invalid JSON input');
    }
  };

  return (
    <div className="space-y-6">
      {/* Subtabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#30363d] pb-3 font-mono text-xs">
        {[
          { id: 'ts', label: 'JSON to TypeScript', icon: <FileCode className="w-4 h-4 text-emerald-400" /> },
          { id: 'csv', label: 'JSON ↔ CSV', icon: <FileSpreadsheet className="w-4 h-4 text-cyan-400" /> },
          { id: 'yaml', label: 'JSON ↔ YAML', icon: <Database className="w-4 h-4 text-purple-400" /> },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition ${
              activeTab === tab.id
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                : 'bg-[#161b22] text-gray-400 hover:text-white'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* 1. JSON to TS */}
      {activeTab === 'ts' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-white font-mono flex items-center gap-2">
                <FileCode className="w-4 h-4 text-emerald-400" />
                JSON to TypeScript Interface Synthesizer
              </h3>
              <p className="text-xs text-gray-400">Generate nested, strongly typed interfaces from raw JSON payloads</p>
            </div>
            <button
              onClick={generateTsInterfaces}
              className="px-4 py-1.5 rounded-xl bg-emerald-500 text-black font-semibold text-xs font-mono hover:bg-emerald-400 transition"
            >
              Generate Types
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <span className="text-xs text-gray-400 font-mono block mb-1">Source JSON</span>
              <textarea
                value={jsonForTs}
                onChange={(e) => setJsonForTs(e.target.value)}
                rows={12}
                className="w-full bg-[#0d1117] border border-[#30363d] rounded-xl p-3 text-xs text-gray-200 font-mono focus:outline-none"
              />
            </div>
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-emerald-400 font-mono">TypeScript Interfaces</span>
                {tsOutput && (
                  <button
                    onClick={() => onCopy(tsOutput, 'ts_out')}
                    className="text-xs text-emerald-400 font-mono hover:text-emerald-300 flex items-center gap-1"
                  >
                    {copiedKey === 'ts_out' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    Copy TS
                  </button>
                )}
              </div>
              <textarea
                readOnly
                value={tsOutput || '// Click "Generate Types" to produce TypeScript definitions...'}
                rows={12}
                className="w-full bg-[#0d1117] border border-[#30363d] rounded-xl p-3 text-xs text-emerald-300 font-mono focus:outline-none"
              />
            </div>
          </div>
        </div>
      )}

      {/* 2. JSON to CSV */}
      {activeTab === 'csv' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-white font-mono flex items-center gap-2">
                <FileSpreadsheet className="w-4 h-4 text-cyan-400" />
                JSON to CSV Spreadsheet Converter
              </h3>
              <p className="text-xs text-gray-400">Convert structured JSON arrays to comma-separated values</p>
            </div>
            <button
              onClick={convertJsonToCsv}
              className="px-4 py-1.5 rounded-xl bg-cyan-500 text-black font-semibold text-xs font-mono hover:bg-cyan-400 transition"
            >
              Convert to CSV
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <textarea
              value={jsonForCsv}
              onChange={(e) => setJsonForCsv(e.target.value)}
              rows={10}
              className="w-full bg-[#0d1117] border border-[#30363d] rounded-xl p-3 text-xs text-gray-200 font-mono focus:outline-none"
            />
            <textarea
              readOnly
              value={csvOutput || 'CSV rows will appear here...'}
              rows={10}
              className="w-full bg-[#0d1117] border border-[#30363d] rounded-xl p-3 text-xs text-cyan-300 font-mono focus:outline-none"
            />
          </div>
        </div>
      )}

      {/* 3. JSON to YAML */}
      {activeTab === 'yaml' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-white font-mono flex items-center gap-2">
                <Database className="w-4 h-4 text-purple-400" />
                JSON to YAML Configuration Transformer
              </h3>
              <p className="text-xs text-gray-400">Convert JSON configs into clean YAML specs</p>
            </div>
            <button
              onClick={convertJsonToYaml}
              className="px-4 py-1.5 rounded-xl bg-purple-500 text-white font-semibold text-xs font-mono hover:bg-purple-400 transition"
            >
              Convert to YAML
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <textarea
              value={jsonForYaml}
              onChange={(e) => setJsonForYaml(e.target.value)}
              rows={10}
              className="w-full bg-[#0d1117] border border-[#30363d] rounded-xl p-3 text-xs text-gray-200 font-mono focus:outline-none"
            />
            <textarea
              readOnly
              value={yamlOutput || '# YAML output will appear here...'}
              rows={10}
              className="w-full bg-[#0d1117] border border-[#30363d] rounded-xl p-3 text-xs text-purple-300 font-mono focus:outline-none"
            />
          </div>
        </div>
      )}
    </div>
  );
};
