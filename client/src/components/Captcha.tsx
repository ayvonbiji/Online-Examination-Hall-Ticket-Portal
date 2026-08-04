import { useEffect, useRef, useState, forwardRef, useImperativeHandle } from "react";
import "./Captcha.css";

const CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function randomText(length = 6) {
  let out = "";
  for (let i = 0; i < length; i++) {
    out += CHARS[Math.floor(Math.random() * CHARS.length)];
  }
  return out;
}

export interface CaptchaHandle {
  isValid: (value: string) => boolean;
  refresh: () => void;
}

const Captcha = forwardRef<CaptchaHandle>((_props, ref) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [text, setText] = useState(randomText());

  function draw(value: string) {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const gradient = ctx.createLinearGradient(0, 0, w, h);
    gradient.addColorStop(0, "#eef4ff");
    gradient.addColorStop(1, "#dfeaff");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, h);

    for (let i = 0; i < 6; i++) {
      ctx.strokeStyle = `rgba(11, 61, 145, ${0.15 + Math.random() * 0.2})`;
      ctx.beginPath();
      ctx.moveTo(Math.random() * w, Math.random() * h);
      ctx.lineTo(Math.random() * w, Math.random() * h);
      ctx.stroke();
    }

    const charWidth = w / value.length;
    for (let i = 0; i < value.length; i++) {
      ctx.save();
      const x = charWidth * i + charWidth / 2;
      const y = h / 2;
      ctx.translate(x, y);
      ctx.rotate((Math.random() - 0.5) * 0.5);
      ctx.font = "bold 26px Inter, sans-serif";
      ctx.fillStyle = i % 2 === 0 ? "#0b3d91" : "#1e5bc6";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(value[i], 0, 0);
      ctx.restore();
    }

    for (let i = 0; i < 40; i++) {
      ctx.fillStyle = `rgba(11, 61, 145, ${Math.random() * 0.25})`;
      ctx.fillRect(Math.random() * w, Math.random() * h, 1.5, 1.5);
    }
  }

  useEffect(() => {
    draw(text);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  useImperativeHandle(ref, () => ({
    isValid: (value: string) => value.trim().toUpperCase() === text,
    refresh: () => setText(randomText())
  }));

  return (
    <div className="captcha-wrap">
      <canvas ref={canvasRef} width={180} height={56} role="img" aria-label="CAPTCHA verification image" />
      <button
        type="button"
        className="captcha-refresh"
        onClick={() => setText(randomText())}
        aria-label="Refresh CAPTCHA"
        title="Refresh CAPTCHA"
      >
        &#8635;
      </button>
    </div>
  );
});

Captcha.displayName = "Captcha";
export default Captcha;
