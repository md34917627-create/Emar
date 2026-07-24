/**
 * Sound synthesizer and Text-To-Speech assistant engine for live trading alerts.
 */

class SoundEngine {
  private ctx: AudioContext | null = null;

  private initCtx() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  // Play a soft pleasant ping when a frame is scanned
  playScanPing() {
    try {
      this.initCtx();
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, this.ctx.currentTime); // A5
      osc.frequency.exponentialRampToValueAtTime(1320, this.ctx.currentTime + 0.08);

      gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.12);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.12);
    } catch (e) {
      console.warn('Audio play failed:', e);
    }
  }

  // Play high-priority signal chime for BUY or SELL
  playSignalAlert(type: 'BUY' | 'SELL') {
    try {
      this.initCtx();
      if (!this.ctx) return;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      if (type === 'BUY') {
        osc.frequency.setValueAtTime(523.25, this.ctx.currentTime); // C5
        osc.frequency.setValueAtTime(659.25, this.ctx.currentTime + 0.1); // E5
        osc.frequency.setValueAtTime(783.99, this.ctx.currentTime + 0.2); // G5
      } else {
        osc.frequency.setValueAtTime(783.99, this.ctx.currentTime); // G5
        osc.frequency.setValueAtTime(659.25, this.ctx.currentTime + 0.1); // E5
        osc.frequency.setValueAtTime(523.25, this.ctx.currentTime + 0.2); // C5
      }

      gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.35);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.35);
    } catch (e) {
      console.warn('Signal alert audio failed:', e);
    }
  }

  // Warning tone for fake breakouts or extreme risk
  playWarningAlert() {
    try {
      this.initCtx();
      if (!this.ctx) return;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(300, this.ctx.currentTime);
      osc.frequency.setValueAtTime(220, this.ctx.currentTime + 0.15);

      gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.3);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.3);
    } catch (e) {
      console.warn('Warning audio failed:', e);
    }
  }

  // Voice Readout of Trading Decision (Supports Bengali & English)
  speakDecision(
    pair: string,
    decision: string,
    reason: string,
    bengaliSummary?: string,
    lang: 'BN' | 'EN' = 'BN'
  ) {
    if (!('speechSynthesis' in window)) return;

    window.speechSynthesis.cancel(); // Stop ongoing speech

    let textToSpeak = '';
    if (lang === 'BN') {
      if (bengaliSummary && bengaliSummary.trim().length > 0) {
        textToSpeak = bengaliSummary;
      } else {
        const decisionBn =
          decision === 'BUY'
            ? 'বাই সিগন্যাল'
            : decision === 'SELL'
            ? 'সেল সিগন্যাল'
            : decision === 'WAIT'
            ? 'অপেক্ষা করুন'
            : 'কোনো ট্রেড নেই';
        textToSpeak = `${pair || 'চার্ট'} বিশ্লেষণ সম্পন্ন। এআই সিদ্ধান্ত: ${decisionBn}। ${reason ? 'কারণ: ' + reason : ''}`;
      }
    } else {
      textToSpeak = `Screen Analysis for ${pair || 'Chart'}. AI Decision is ${decision}. ${reason ? 'Key reason: ' + reason : ''}`;
    }

    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.rate = 0.98;
    utterance.pitch = 1.0;

    const voices = window.speechSynthesis.getVoices();
    if (lang === 'BN') {
      utterance.lang = 'bn-BD';
      const bnVoice = voices.find(
        (v) => v.lang.startsWith('bn') || v.lang.includes('BD') || v.lang.includes('IN')
      );
      if (bnVoice) {
        utterance.voice = bnVoice;
      }
    } else {
      utterance.lang = 'en-US';
      const engVoice = voices.find(
        (v) => v.lang.startsWith('en') && (v.name.includes('Natural') || v.name.includes('Google') || v.name.includes('Samantha'))
      );
      if (engVoice) {
        utterance.voice = engVoice;
      }
    }

    window.speechSynthesis.speak(utterance);
  }
}

export const soundEngine = new SoundEngine();
