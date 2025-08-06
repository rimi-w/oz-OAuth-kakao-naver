import { kakaoClientId } from "./src/constants/env";

const kakaoLoginButton = document.querySelector(`#kakao`);
const naverLoginButton = document.querySelector(`#naver`);
const userImg = document.querySelector(`#user_img`);
const userName = document.querySelector(`#user_name`);
const logoutButton = document.querySelector(`#logout_button`);

const redirectUri = `http://localhost:5501`;
let kakaoAccessToken = ``;

const renderUserInfo = (name, imgUrl) => {
  userImg.src = imgUrl;
  userName.textContent = name;
};

kakaoLoginButton.onclick = () => {
  location.href = `https://kauth.kakao.com/oauth/authorize?client_id=${kakaoClientId}&redirect_uri=${redirectUri}&response_type=code`;
};

window.onload = () => {
  const url = new URL(location.href);
  const urlParams = url.searchParams;
  const authorizationCode = urlParams.get(`code`);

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
        .then((res) =>
          renderUserInfo(res.data.nickname, res.data.profile_image)
        );
    });
};

logoutButton.onclick = () => {
  axios
    .delete(`http://localhost:3000/kakao/logout`, {
      data: { kakaoAccessToken },
    })
    .then((res) => {
      console.log(res.data);
      renderUserInfo(``, ``);
    });
};
