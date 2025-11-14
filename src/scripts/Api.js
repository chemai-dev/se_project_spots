class Api {
  constructor(options) {
    // constructor body
  }

  getInitialCards() {
    return fetch("https://around-api.en.tripleten-services.com/v1/cards", {
      headers: {
        authorization: "e51be421-8238-453e-addc-350b196b9d70",
      },
    }).then((res) => res.json());
  }

  // other methods for working with the API
}

export default Api;
