import React, { useState, useRef } from "react";
import axios from 'axios'; 
import { AudioRecorder, useAudioRecorder } from 'react-audio-voice-recorder';
import toast from 'react-hot-toast';
import { useAuthContext } from '../../hooks/useAuthContext';
import "./SpeechToText.css"
const apiURL = import.meta.env.VITE_BACKEND_URL;

const SpeechToText = () => {

  const [audioFile, setAudioFile] = useState(null)
  const [transcript, setTranscript] = useState("")
  const [selectedLanguage, setSelectedLanguage] = useState("en")
  const transcriptRef = useRef()

  const { user } = useAuthContext();

  const languages = [
    { code: 'en', name: 'English' },
    { code: 'es', name: 'Spanish' },
    { code: 'fr', name: 'French' },
    { code: 'de', name: 'German' },
    { code: 'it', name: 'Italian' },
    { code: 'pt', name: 'Portuguese' },
    { code: 'ru', name: 'Russian' },
    { code: 'ja', name: 'Japanese' },
    { code: 'ko', name: 'Korean' },
    { code: 'zh', name: 'Chinese (Mandarin)' },
    { code: 'ar', name: 'Arabic' },
    { code: 'hi', name: 'Hindi' },
    { code: 'bn', name: 'Bengali' },
    { code: 'pa', name: 'Punjabi' },
    { code: 'te', name: 'Telugu' },
    { code: 'mr', name: 'Marathi' },
    { code: 'ta', name: 'Tamil' },
    { code: 'ur', name: 'Urdu' },
    { code: 'gu', name: 'Gujarati' },
    { code: 'kn', name: 'Kannada' },
    { code: 'or', name: 'Oriya' },
    { code: 'ml', name: 'Malayalam' },
    { code: 'as', name: 'Assamese' },
    { code: 'mai', name: 'Maithili' },
    { code: 'ne', name: 'Nepali' },
    { code: 'sd', name: 'Sindhi' },
    { code: 'doi', name: 'Dogri' },
    { code: 'mni', name: 'Manipuri' },
    { code: 'sat', name: 'Santali' },
    { code: 'lus', name: 'Mizo' },
    { code: 'bho', name: 'Bhojpuri' },
    { code: 'awa', name: 'Awadhi' },
    { code: 'hif', name: 'Fiji Hindi' },
    { code: 'nl', name: 'Dutch' },
    { code: 'sv', name: 'Swedish' },
    { code: 'da', name: 'Danish' },
    { code: 'no', name: 'Norwegian' },
    { code: 'fi', name: 'Finnish' },
    { code: 'pl', name: 'Polish' },
    { code: 'cs', name: 'Czech' },
    { code: 'sk', name: 'Slovak' },
    { code: 'hu', name: 'Hungarian' },
    { code: 'ro', name: 'Romanian' },
    { code: 'bg', name: 'Bulgarian' },
    { code: 'hr', name: 'Croatian' },
    { code: 'sl', name: 'Slovenian' },
    { code: 'et', name: 'Estonian' },
    { code: 'lv', name: 'Latvian' },
    { code: 'lt', name: 'Lithuanian' },
    { code: 'el', name: 'Greek' },
    { code: 'tr', name: 'Turkish' },
    { code: 'uk', name: 'Ukrainian' },
    { code: 'he', name: 'Hebrew' },
    { code: 'fa', name: 'Persian' },
    { code: 'th', name: 'Thai' },
    { code: 'vi', name: 'Vietnamese' },
    { code: 'id', name: 'Indonesian' },
    { code: 'ms', name: 'Malay' },
    { code: 'tl', name: 'Tagalog' },
    { code: 'sw', name: 'Swahili' },
    { code: 'am', name: 'Amharic' },
    { code: 'ha', name: 'Hausa' },
    { code: 'yo', name: 'Yoruba' },
    { code: 'ig', name: 'Igbo' },
    { code: 'zu', name: 'Zulu' },
    { code: 'xh', name: 'Xhosa' },
    { code: 'af', name: 'Afrikaans' },
    { code: 'st', name: 'Sesotho' },
    { code: 'tn', name: 'Setswana' },
    { code: 'ts', name: 'Xitsonga' },
    { code: 've', name: 'Tshivenda' },
    { code: 'nr', name: 'Ndebele' },
    { code: 'ss', name: 'Swati' },
    { code: 'nso', name: 'Sepedi' },
  ];

  const recorderControls = useAudioRecorder(
    {
      noiseSuppression: true,
      echoCancellation: true,
    },
    (err) => console.log(err)
  );
  const addAudioElement = async(blob) => {
    const url = URL.createObjectURL(blob);
    const buffer = await blob.arrayBuffer()
    const file = new File([buffer], "audio.webm", {
      type: blob.type,
      lastModified: Date.now(),
    })
    setAudioFile(file)
    const audio = document.createElement("audio");
    audio.src = url;
    audio.controls = true;
    const audioHolder = document.getElementById('audio');
    audioHolder.appendChild(audio);
  };

  const handleUpload = async() => {
    try {
      if(user) {
        const formData = new FormData();
        formData.append('file', audioFile);
        formData.append('language', selectedLanguage);
        const config = {
          headers: {
            Authorization: `Bearer ${user?.accessToken}`,
            'Content-Type': 'multipart/form-data'
          },
        };
        const response = await axios.post(`${apiURL}/api/v1/speechtotext/`, formData, config);
        if(response && response.status == 200) {
          setTranscript(response?.data?.transcript)
        }
      }
    } catch(error) {
      console.log(error);
      toast.error(error?.message);
    }
  }

    const handleCopyClick = async () => {      
      try {
        const textToCopy = transcriptRef.current.textContent;
        await navigator.clipboard.writeText(textToCopy);
        toast.success('Text copied to clipboard');
      } catch (error) {
        console.error('Failed to copy text: ', error);
        toast.error('Failed to copy text to clipboard');
      }
    };

    return (
      <div className="stt__page__container">
        <h1>Speech to text</h1>
        <div className="language-selector">
          <label htmlFor="language">Select Language:</label>
          <select 
            id="language" 
            value={selectedLanguage} 
            onChange={(e) => setSelectedLanguage(e.target.value)}
          >
            {languages.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.name}
              </option>
            ))}
          </select>
        </div>
        <AudioRecorder 
          onRecordingComplete={(blob) => addAudioElement(blob)}
          recorderControls={recorderControls}
          showVisualizer={true}
        />
        <button className="primary__btn" onClick={recorderControls.stopRecording}>Stop recording</button>
        <button className="primary__btn" onClick={handleUpload}>SUBMIT</button>
        <div id="audio"></div>
        <div className="stt__content">
          <div ref={transcriptRef}>
            {transcript}
          </div>
          {(transcript.length) > 0 && 
            (<button className="secondary__btn" onClick={handleCopyClick}>Copy</button>)
          }
        </div>
      </div>
    );
}

export default SpeechToText;
