import axios from 'axios';
import React, { useState, useEffect, useRef } from 'react';

export default function ChatBot({ config, setMessages, messages }) {
  
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const chatRef = useRef(null);
  const messagesEndRef = useRef(null);
  const [isDialogBoxOpen, setDialogBoxOpen] = useState(false);
  

  useEffect(() => {}, [messages, isDialogBoxOpen]);

  const handleSend = async (e) => {
    e.preventDefault();
    var userMsg = {
      role: "user",
      thread_id: messages[messages.length - 1].thread_id,
      text: input,
      feedback_action: messages[messages.length - 1].feedback_action
    }
    setMessages([...messages, userMsg]);
    if(messages[messages.length - 1].feedback_action == "Review and Approve or Revise Command Code"){
      // TODO : implement the logic to revise command class
      var payload = {
        model_type: config.model_type,
        feedback_action: "revise_command",
        thread_id: messages[messages.length - 1].thread_id,
        feedback_prompt: input
      }

      await invokeAgentAsync(payload, "revise_command", async (resp) => {
        var message = {
          role: "model",
          thread_id: messages[messages.length - 1].thread_id,
          text: resp.data.result.__interrupt__[0].value.Code,
          feedback_action: messages[messages.length - 1].feedback_action,
          status: 'pending'
        };
        console.log("Revising command code.");
        setMessages([...messages, message]);
      });
    }
    else if(messages[messages.length - 1].feedback_action == "Review and Approve or Revise Get/Set Command Code"){
      // TODO : implement the logic to revise get set command class
      var payload = {
        model_type: config.model_type,
        feedback_action: "revise_get_set_command",
        thread_id: messages[messages.length - 1].thread_id,
        feedback_prompt: input
      }

      await invokeAgentAsync(payload, "revise_get_set_command", async (resp) => {
        var message = {
          role: "model",
          thread_id: messages[messages.length - 1].thread_id,
          text: resp.data.result.__interrupt__[0].value.Code,
          feedback_action: messages[messages.length - 1].feedback_action,
          status: 'pending'
        };
        console.log("Revising command code.");
        setMessages([...messages, message]);
      });
    }
    setInput("");
    setDialogBoxOpen(false);
  };

  const handleDecision = async (index, decision) => {
    if(decision == 'accepted'){
      setDialogBoxOpen(false);
      // TODO: implement logic to resume code generation process.
      var lastIndex = messages.length -1;
      var updatedMessages = [...messages.slice(0, lastIndex), {
        ...messages[lastIndex],
        status: 'accepted'
      }];
      console.log(updatedMessages);
      if(messages[messages.length - 1].feedback_action == "Review and Approve or Revise Command Code")
      {
        // TODO : implement the logic to revise command class
        var payload = {
          thread_id: messages[messages.length - 1].thread_id,
          feedback_action: "approved_command",
          model_type: config.model_type
        };
        await invokeAgentAsync(payload, "approved_command", async(resp) => {
          // console.log(`Response obtained for approved command class is : ${resp}`);
          var message = {
            thread_id : resp.data.thread_id,
            role: 'model',
            status: "pending",
            text: resp.data.result.__interrupt__[0].value.Code,
            feedback_action: resp.data.result.__interrupt__[0].value.Task
          }
          console.log(messages);
          setMessages([...updatedMessages, message]);
          // setMessages([...messages, message]);
        });
      }
      else if(messages[messages.length - 1].feedback_action == "Review and Approve or Revise Get/Set Command Code"){
        // TODO : implement the logic to revise get set command class
        var payload = {
          thread_id: messages[messages.length - 1].thread_id,
          feedback_action: "approved_get_set_command",
          model_type: config.model_type
        };
        await invokeAgentAsync(payload, "approved_get_set_command", async(resp) => {
          console.log(`Response obtained for approved get/set command class is : ${resp}`);
          var message = {
            thread_id : resp.data.thread_id,
            role: 'model',
            status: "accepted",
            text: resp.data.result.device_info_api_code,
            feedback_action: resp.data.feedback_action
          }
          setMessages([...updatedMessages, message]);
          // setMessages([...messages, message]);
        });
      }
    }
    else if(decision == 'revise'){
      setDialogBoxOpen(true);
    }
  };

  const invokeAgentAsync = async (config, operationName, successCallBackAsync) => {
    console.warn(config)
    return await axios.post(`http://${process.env.REACT_APP_AGENT_URL}/resume`, config).then(async (resp) => {
      await successCallBackAsync(resp);
    })
    .catch((er) => {
      console.log(`Error occurred while executing the operation ${operationName} : ${er}`);
    });

  }

  return (
    <div className="flex flex-col h-full bg-slate-950">
      
      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6 custom-scrollbar">
        {messages.map((msg, index) => (
          <div 
            key={index} 
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div 
              className={`max-w-[85%] rounded-2xl px-5 py-3.5 text-sm leading-relaxed shadow-sm ${
                msg.role === 'user' 
                  ? 'bg-blue-600 text-white rounded-br-none' 
                  : 'bg-slate-800 text-slate-200 rounded-bl-none border border-slate-700'
              }`}
            >
              <div className="whitespace-pre-wrap font-mono text-xs mb-1 opacity-50 uppercase tracking-wide">
                {msg.role === 'user' ? 'You' : 'Gemini'}
              </div>
              <div className="whitespace-pre-wrap font-sans">
                {msg.text}
              </div>

              {/* Accept / Reject Buttons for Model */}
              {msg.role === 'model' && msg.status !== 'error' && (
                <div className="mt-3 pt-2 border-t border-slate-700/50 flex gap-2">
                  {msg.status === 'pending' ? (
                    <>
                      <button 
                        onClick={(e) => handleDecision(index, 'accepted')}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 text-xs font-medium rounded border border-emerald-500/20 transition-all"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                        Accept
                      </button>
                      <button 
                        onClick={() => handleDecision(index, 'revise')}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs font-medium rounded border border-red-500/20 transition-all"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                        Revise
                      </button>
                    </>
                  ) : (
                    <div className={`flex items-center gap-1.5 text-xs font-medium ${msg.status === 'accepted' ? 'text-emerald-400' : 'text-red-400'}`}>
                      {msg.status === 'accepted' ? (
                        <>
                           <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                           Accepted
                        </>
                      ) : (
                        <>
                          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                          Rejected
                        </>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
             <div className="bg-slate-800 rounded-2xl px-5 py-4 rounded-bl-none border border-slate-700 flex items-center gap-2">
                <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"></span>
                <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce delay-75"></span>
                <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce delay-150"></span>
             </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-slate-900 border-t border-slate-800">
        <form className="relative flex gap-2 items-end max-w-4xl mx-auto">
          <div className="relative flex-1">
             <textarea
              disabled={!isDialogBoxOpen}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend(e);
                }
              }}
              placeholder="Ask to generate code..."
              rows={1}
              className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl pl-4 pr-12 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none custom-scrollbar"
              style={{ minHeight: '48px', maxHeight: '120px' }}
            />
          </div>
          <button
            onClick={async (e) => await handleSend(e)}
            type="submit"
            disabled={!isDialogBoxOpen || !input.trim()}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-slate-700 disabled:text-slate-500 text-white p-3 rounded-xl transition-colors flex-shrink-0 shadow-lg"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
          </button>
        </form>
      </div>
    </div>
  );
}