import React from 'react'
import axios from 'axios';

function ConfigForm({ config, onChange, onApply, onGenerateCode }) {
    const protocols = ["Http", "Tcp", "SSH", "Telnet"];
    const model_type = ["http_json", "http_xml", "ssh", "telnet", "tcp_socket", "tcp_simpletcp"]
    const updateField = (field, value) => {
      onChange({ ...config, [field]: value });
    };
  
    // Key-Value Pair Handlers
    const addKvPair = () => {
      const newId = config.kvPairs.length > 0 ? Math.max(...config.kvPairs.map(p => p.id)) + 1 : 1;
      const newPairs = [...config.kvPairs, { id: newId, key: '', value: '' }];
      updateField('kvPairs', newPairs);
    };
  
    const removeKvPair = (id) => {
      const newPairs = config.kvPairs.filter(p => p.id !== id);
      updateField('kvPairs', newPairs);
    };
  
    const updateKvPair = (id, field, val) => {
      const newPairs = config.kvPairs.map(p => {
        if (p.id === id) {
          return { ...p, [field]: val };
        }
        return p;
      });
      updateField('kvPairs', newPairs);
    };
  
    return (
      <div className="space-y-8 pb-10">
        
        {/* Protocol Selection */}
        <section>
          <label className="block text-sm font-medium text-slate-400 mb-2">
            Protocol
          </label>
          <select
            value={config.protocol}
            onChange={(e) => updateField('protocol_name', e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
          >
            {protocols.map(p => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </section>

        <section>
          <label className="block text-sm font-medium text-slate-400 mb-2">
            Protocol
          </label>
          <select
            value={config.protocol}
            onChange={(e) => updateField('model_type', e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
          >
            {model_type.map(p => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </section>
  
        {/* Key Value Pairs */}
        <section>
          <div className="flex justify-between items-center mb-3">
            <label className="block text-sm font-medium text-slate-400">
              Configuration Parameters
            </label>
            <button
              onClick={addKvPair}
              className="text-xs bg-blue-600 hover:bg-blue-700 text-white px-2 py-1 rounded transition-colors flex items-center gap-1"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
              Add Param
            </button>
          </div>
          
          <div className="space-y-3">
            {config.kvPairs.length === 0 && (
              <p className="text-xs text-slate-600 italic text-center py-4 border border-dashed border-slate-800 rounded">
                No parameters added
              </p>
            )}
            
            {config.kvPairs.map((pair) => (
              <div key={pair.id} className="bg-slate-800/50 p-3 rounded-lg border border-slate-800 group relative">
                <div className="grid gap-3">
                  <div>
                    <label className="text-xs text-slate-500 uppercase font-bold tracking-wider">Key (String)</label>
                    <input
                      type="text"
                      placeholder="e.g., timeout"
                      value={pair.key}
                      onChange={(e) => updateKvPair(pair.id, 'key', e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1.5 text-sm text-white focus:border-blue-500 outline-none mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-500 uppercase font-bold tracking-wider">Value (Object/JSON)</label>
                    <textarea
                      rows="2"
                      placeholder='e.g., { "retry": 3, "enabled": true }'
                      value={pair.value}
                      onChange={(e) => updateKvPair(pair.id, 'value', e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1.5 text-sm text-white font-mono focus:border-blue-500 outline-none mt-1 resize-y"
                    />
                  </div>
                </div>
                <button
                  onClick={() => removeKvPair(pair.id)}
                  className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow-md opacity-0 group-hover:opacity-100 transition-opacity"
                  title="Remove"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                </button>
              </div>
            ))}
          </div>
        </section>
  
        {/* Descriptions */}
        <section className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-2">
              Command Class Description
            </label>
            <textarea
              rows="3"
              value={config.commandDesc}
              onChange={(e) => updateField('command_desc', e.target.value)}
              placeholder="Describe the responsibility and methods of the Command class..."
              className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-sm"
            />
          </div>
  
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-2">
              DeviceInfoApiClient Class Description
            </label>
            <textarea
              rows="3"
              value={config.clientDesc}
              onChange={(e) => updateField('device_info_api_desc', e.target.value)}
              placeholder="Describe the responsibility of the DeviceInfoApiClient class..."
              className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-sm"
            />
          </div>
  
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-2">
              Get/Set Command Desc
            </label>
            <textarea
              rows="3"
              value={config.get_set_command_desc}
              onChange={(e) => updateField('get_set_command_desc', e.target.value)}
              placeholder="Describe the responsibility of the Get/Set Command classes..."
              className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-sm"
            />
          </div>
        </section>
  
        {/* Action Buttons */}
        <div className="pt-4 border-t border-slate-800">
          <button
            onClick={onApply}
            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-medium py-2.5 rounded-lg shadow-lg shadow-blue-900/20 transition-all active:scale-[0.98] flex items-center justify-center gap-2"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"></path></svg>
            Apply Config & Reset Chat
          </button>
          <p className="text-center text-xs text-slate-500 mt-3">
            Applying configuration will start a new chat session with the updated context.
          </p>
        </div>
      </div>
    );
}

export default ConfigForm