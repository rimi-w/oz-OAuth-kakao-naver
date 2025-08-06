const express = require(`express`);
const cors = require(`cors`);
const axios = require(`axios`);
const dotenv = require(`dotenv`);

dotenv.config();

const kakaoClientId = process.env.KAKAO_REST_API;
const redirectUri = `http://localhost:5501`;

const app = express();

app.use(
  cors({
    origin: [`http://127.0.0.1:5501`, `http://localhost:5501`],
    methods: [`OPTIONS`, `POST`, `DELETE`],
  })
);

app.use(express.json());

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

app.listen(3000, () => console.log(`server started!!`));
