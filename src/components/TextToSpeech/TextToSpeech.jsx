import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { useTextContext } from '../../context/TextContext';
import './TextToSpeech.css';

const TextToSpeech = () => {
  const [text, setText] = useState('');
  const [voices, setVoices] = useState([]);
  const [selectedVoice, setSelectedVoice] = useState(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const { updateSharedText, updateSelectedVoice } = useTextContext();

  useEffect(() => {
    const loadVoices = () => {
      const availableVoices = window.speechSynthesis.getVoices();
      setVoices(availableVoices);
      if (availableVoices.length > 0 && !selectedVoice) {
        setSelectedVoice(availableVoices[0]);
      }
    };

    const refresh = () => {
      loadVoices();
      if (!window.speechSynthesis.getVoices().length && 'onvoiceschanged' in window.speechSynthesis) {
        window.speechSynthesis.onvoiceschanged = loadVoices;
      }
    };

    refresh();
  }, []);

  const handleConvertTextToSpeech = () => {
    if (!text.trim()) {
      toast.error('Please enter some text to convert.');
      return;
    }

    if (!('speechSynthesis' in window)) {
      toast.error('Text-to-Speech is not supported in this browser.');
      return;
    }

    const installedVoices = window.speechSynthesis.getVoices();
    if (!installedVoices.length) {
      toast.error('Voice list not loaded yet. Please wait a moment and try again.');
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    const voiceToUse = selectedVoice || installedVoices[0];

    if (voiceToUse) {
      utterance.voice = voiceToUse;
    }

    utterance.rate = 1;
    utterance.pitch = 1;

    utterance.onstart = () => {
      setIsSpeaking(true);
      setIsPaused(false);
    };

    utterance.onend = () => {
      setIsSpeaking(false);
      setIsPaused(false);
    };

    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
    toast.success('Speaking...');
  }; 

  const handlePause = () => {
    if (window.speechSynthesis.speaking) {
      window.speechSynthesis.pause();
      setIsPaused(true);
      toast.success('Audio paused');
    }
  };

  const handleResume = () => {
    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
      setIsPaused(false);
      toast.success('Audio resumed');
    }
  };

  const handleStop = () => {
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
    setIsPaused(false);
    toast.success('Audio stopped');
  };

  const shareTextForGames = () => {
    if (!text.trim()) {
      toast.error('Please enter text first');
      return;
    }
    updateSharedText(text);
    updateSelectedVoice(selectedVoice);
    toast.success('Text shared with games! Switch to a game tab to start playing.');
  };

  return (
    <div className='tts__page__container'>
      <h1>Text to Speech</h1>
      <textarea
        placeholder="Enter text to convert to speech"
        value={text}
        onChange={(e) => {setText(e.target.value)}}
      />
      <select
        value={selectedVoice ? selectedVoice.name : ''}
        onChange={(e) => {
          const voice = voices.find(v => v.name === e.target.value);
          setSelectedVoice(voice);
        }}
        disabled={!voices.length}
      >
        {voices.map((voice, index) => (
          <option key={index} value={voice.name}>
            {voice.name} ({voice.lang})
          </option>
        ))}
      </select>
      <button className="primary__btn" onClick={handleConvertTextToSpeech}>Convert to Speech</button>
      <button className="primary__btn share__btn" onClick={shareTextForGames}>Share Text for Games</button>
      <div style={{marginTop: '10px', display: 'flex', gap: '10px'}}>
        <button className="primary__btn" onClick={handlePause} disabled={isPaused || !isSpeaking}>Pause</button>
        <button className="primary__btn" onClick={handleResume} disabled={!isPaused}>Resume</button>
        <button className="primary__btn" onClick={handleStop} disabled={!isSpeaking && !isPaused}>Stop</button>
      </div>
    </div>
  );
};

export default TextToSpeech;
