import {kakaoClientId, naverClientId, naverSecret} from (`./src/constants/env`)

const kakaoLoginButton = document.querySelector(`#kakao`);
const naverLoginButton = document.querySelector(`#naver`);
const userImg = document.querySelector(`#user_img`);
const userName = document.querySelector(`#user_name`);
const logoutButton = document.querySelector(`#logout_button`);

const redirectUri = `http://localhost:5501`;
let kakaoAccessToken = ``;

let naverAccessToken = ``;

const url = new URL(location.href);
const urlParams = url.searchParams;
const authorizationCode = urlParams.get(`code`);
const naverState = urlParams.get(`state`);

let currentOAuthService = ``;

const renderUserInfo = (name, imgUrl) => {
  userImg.src = imgUrl;
  userName.textContent = name;
};

kakaoLoginButton.onclick = () => {
  location.href = `https://kauth.kakao.com/oauth/authorize?client_id=${kakaoClientId}&redirect_uri=${redirectUri}&response_type=code`;
};

naverLoginButton.onclick = () => {
  location.href = `https://nid.naver.com/oauth2.0/authorize?client_id=${naverClientId}&response_type=code&redirect_uri=${redirectUri}&state=${naverSecret}`;
};

if (authorizationCode) {
  if (naverState) {
    axios
      .post(`http://localhost:3000/naver/login`, {
        authorizationCode,
      })
      .then((res) => {
        naverAccessToken = res.data;
        axios
          .post(`http://localhost:3000/naver/userinfo`, {
            naverAccessToken,
          })
          .then((res) => {
            renderUserInfo(res.data.nickname, res.data.profile_image);
            currentOAuthService = `naver`;
          });
      });
  } else {
    window.onload = () => {
      axios
        .post(`http://localhost:3000/kakao/login`, {
          authorizationCode,
        })
        .then((res) => {
          kakaoAccessToken = res.data;
          axios
            .post(`http://localhost:3000/kakao/userinfo`, {
              kakaoAccessToken,
            })
            .then((res) => {
              renderUserInfo(res.data.nickname, res.data.profile_image);
              currentOAuthService = `kakao`;
            });
        });
    };
  }
}

logoutButton.onclick = () => {
  if (currentOAuthService === `naver`) {
    axios
      .delete(`http://localhost:3000/naver/logout`, {
        data: { naverAccessToken },
      })
      .then((res) => {
        console.log(res.data);
        renderUserInfo(``, ``);
      });
  } else {
    axios
      .delete(`http://localhost:3000/kakao/logout`, {
        data: { kakaoAccessToken },
      })
      .then((res) => {
        console.log(res.data);
        renderUserInfo(``, ``);
      });
  }
};
