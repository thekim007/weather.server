// 환경 변수 로드 (최상단에 위치해야 합니다)
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const app = express();
const port = process.env.PORT || 5000;

// 미들웨어 설정
app.use(cors()); 
app.use(express.json());

// 1. .env 파일에서 불러온 키로 Gemini API 클라이
// 언트 초기화
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// 2. 옷차림 추천 API 엔드포인트
app.post('/api/recommend-clothing', async (req, res) => {
  const { prompt } = req.body;

  if (!process.env.GEMINI_API_KEY) {
    return res.status(500).json({ error: '서버에 API 키가 설정되지 않았습니다.' });
  }

  try {
    // 사용할 모델 지정 (빠르고 저렴한 flash 모델 권장)
    const model = genAI.getGenerativeModel({ 
        model: "gemini-2.5-flash",
        systemInstruction: "당신은 친절한 패션 및 날씨 전문가입니다. 사용자의 지역 날씨를 바탕으로 실용적이고 센스 있는 옷차림과 외출 팁을 2~3문장으로 다정하게 추천해주세요."
    });

    // 프롬프트 전송 및 텍스트 응답 추출
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    // 프론트엔드로 결과 전송
    res.json({ recommendation: text });

  } catch (error) {
    console.error('Gemini API 에러:', error);
    res.status(500).json({ error: 'AI 추천을 생성하는 중 오류가 발생했습니다.' });
  }
});

// 서버 실행
app.listen(port, () => {
  console.log(`🚀 서버가 http://localhost:${port} 에서 실행 중입니다.`);
});