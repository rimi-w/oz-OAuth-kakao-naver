const express = require(`express`);
const cors = require(`cors`);
const axios = require(`axios`);
const dotenv = require(`dotenv`);

dotenv.config();

const kakaoClientId = process.env.KAKAO_REST_API;
const redirectUri = `http://localhost:5501`;

const naverClientId = process.env.NAVER_CLIENT_ID;
const naverClientSecret = process.env.NAVER_CLIENT_SECRET;
const naverSecret = process.env.NAVER_SECRET;

const app = express();

app.use(
  cors({
    origin: [`http://127.0.0.1:5501`, `http://localhost:5501`],
    methods: [`OPTIONS`, `POST`, `DELETE`],
  })
);

app.use(express.json());

// kakao
app.post(`/kakao/login`, (req, res) => {
  const { authorizationCode } = req.body;

  axios
    .post(
      `https://kauth.kakao.com/oauth/token`,
      {
        grant_type: `authorization_code`,
        client_id: kakaoClientId,
        redirect_uri: redirectUri,
        code: authorizationCode,
      },
      {
        headers: {
          "Content-Type": `application/x-www-form-urlencoded;charset=utf-8`,
        },
      }
    )
    .then((response) => res.send(response.data.access_token));
});

app.post(`/kakao/userinfo`, (req, res) => {
  const { kakaoAccessToken } = req.body;
  axios
    .get(`https://kapi.kakao.com/v2/user/me`, {
      headers: {
        Authorization: `Bearer ${kakaoAccessToken}`,
        "Content-Type": `application/x-www-form-urlencoded;charset=utf-8`,
      },
    })
    .then((response) => res.send(response.data.properties));
});

app.delete(`/kakao/logout`, (req, res) => {
  const { kakaoAccessToken } = req.body;
  axios
    .post(
      `https://kapi.kakao.com/v1/user/logout`,
      {},
      {
        headers: {
          Authorization: `Bearer ${kakaoAccessToken}`,
        },
      }
    )
    .then((response) => res.send(`logout success`));
});

// naver
app.post(`/naver/login`, (req, res) => {
  const { authorizationCode } = req.body;

  axios
    .post(
      `https://nid.naver.com/oauth2.0/token?client_id=${naverClientId}&client_secret=${naverClientSecret}&grant_type=authorization_code&state=${naverSecret}&code=${authorizationCode}`
    )
    .then((response) => res.send(response.data.access_token));
});

app.post(`/naver/userinfo`, (req, res) => {
  const { naverAccessToken } = req.body;
  axios
    .get(`https://openapi.naver.com/v1/nid/me`, {
      headers: {
        Authorization: `Bearer ${naverAccessToken}`,
      },
    })
    .then((response) => res.send(response.data.response));
});

app.delete(`/naver/logout`, (req, res) => {
  const { naverAccessToken } = req.body;
  axios
    .post(
      `https://nid.naver.com/oauth2.0/token?grant_type=delete&client_id=${naverClientId}&client_secret=${naverClientSecret}&access_token=${naverAccessToken}&service_provider=NAVER`
    )
    .then((response) => res.send(`logout success`));
});

app.listen(3000, () => console.log(`server started!!`));
