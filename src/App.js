import React, { useEffect, useState } from 'react';
import ConfigForm from './Components/ConfigForm.js';
import ChatBot from './Components/ChatBot.js';
import axios from 'axios';

export default function App() {
  // Central state for the configuration form
  const [config, setConfig] = useState({
    class_name: "command_code",
    protocol_name: 'Http',
    code: "",
    model_type: 'http_json',
    command_desc: '',
    device_info_api_desc: '',
    get_set_command_desc: '',
    kvPairs: [] // Array of { id, key, value }
  });

  // Used to reset the chat when configuration is applied
  const [chatSessionId, setChatSessionId] = useState(0);
  const [messages, setMessages] = useState([]);
  useEffect(() => {}, [messages]);

  const handleConfigChange = (newConfig) => {
    setConfig(newConfig);
  };
  // {
  //   "class_name": "command_code",
  //   "protocol_name": "Http",
  //   "code": "",
  //   "model_type": "http_json", 
  //   "device_info_api_desc": "Implement the api client class which instantiates the get command classes and invoke their ExecuteAsync method for fetching the device property values.",
  //   "command_desc":"Create a C# Http command class.",
  //   "get_set_command_desc":"Implement property command classes."
  // }
  const generateCode = async () => {
    var getKeyValPair = concatKeyValPair();
    config.get_set_command_desc = `${config.get_set_command_desc} | ${getKeyValPair}`;
    await axios.post(`http://${process.env.REACT_APP_AGENT_URL}/start`, config).then((resp) => {
      console.log(`Response obtained : ${resp.data.result.__interrupt__[0].value.Code}`)
      if(resp.data.result.__interrupt__[0].value.Code){
        var msg = {
          role: 'model',
          text: resp.data.result.__interrupt__[0].value.Code,
          feedback_action: resp.data.result.__interrupt__[0].value.Task,
          thread_id: resp.data.thread_id,
          status: "pending"
        }
        setMessages([msg]);
      }
    }).catch((er) => {
      console.error(`Error occurred while generating code. ${er}`);
    });
  }

  const concatKeyValPair = () => {
    var msg = "";
    for(var i=0;i<config.kvPairs.length; i++){
      if(config.kvPairs[i].length == 3){
        msg = `${msg} | ${config.kvPairs[i][1]} :- ${config.kvPairs[i][2]}`;
      }
    }

    return msg;
  }

  const handleApplyConfig = async () => {
    // Incrementing the session ID forces the ChatBot to re-initialize with new context
    setChatSessionId(prev => prev + 1);
    await generateCode();
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col md:flex-row overflow-hidden font-sans">
      {/* Left Panel: Configuration Form */}
      <div className="w-full md:w-5/12 lg:w-1/3 border-r border-slate-800 flex flex-col h-screen">
        <div className="p-4 border-b border-slate-800 bg-slate-900/50 backdrop-blur-sm">
          <h1 className="text-xl font-bold text-blue-400 flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.38a2 2 0 0 0-.73-2.73l-.15-.1a2 2 0 0 1-1-1.72v-.51a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"></path><circle cx="12" cy="12" r="3"></circle></svg>
            DevGen Config
          </h1>
        </div>
        <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
          <ConfigForm 
            config={config} 
            onChange={handleConfigChange} 
            onApply={handleApplyConfig}
          />
        </div>
      </div>

      {/* Right Panel: Chatbot */}
      <div className="w-full md:w-7/12 lg:w-2/3 bg-slate-950 flex flex-col h-screen">
         <div className="p-4 border-b border-slate-800 bg-slate-950 shadow-sm z-10">
          <h2 className="text-lg font-medium text-slate-300 flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-emerald-400"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
            Assistant
          </h2>
        </div>
        <div className="flex-1 overflow-hidden relative">
          <ChatBot 
            key={chatSessionId} 
            config={config}
            setMessages={setMessages}
            messages={messages}
          />
        </div>
      </div>
    </div>
  );
}