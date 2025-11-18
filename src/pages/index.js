import "./index.css";
import {
  enableValidation,
  configure,
  toggleButtonState,
  resetValidation,
} from "../scripts/validation.js";
import Api from "../utils/Api.js";
import { setButtonText } from "../utils/helpers.js";

const cardTemplate = document
  .querySelector("#card-template")
  .content.querySelector(".card");

const editProfileButton = document.querySelector(".profile__edit-button");
const editProfileModal = document.querySelector("#edit-profile-modal");
const editProfileForm = editProfileModal.querySelector(".modal__form");
const editProfileCloseButton = editProfileModal.querySelector(
  ".modal__close-button"
);
const editProfileNameInput = editProfileModal.querySelector("#profile-name");
const editProfileDescriptionInput = editProfileModal.querySelector(
  "#profile-description"
);

const newPostButton = document.querySelector(".profile__post-button");
const newPostModal = document.querySelector("#new-post-modal");
const newPostCloseButton = newPostModal.querySelector(".modal__close-button");
const newPostForm = newPostModal.querySelector(".modal__form");
const newPostImageLinkInput = newPostModal.querySelector("#post-image-link");
const newPostCaptionInput = newPostModal.querySelector("#post-caption");

const avatarButton = document.querySelector(".profile__avatar-button");
const avatarModal = document.querySelector("#edit-avatar-modal");
const avatarCloseButton = avatarModal.querySelector(".modal__close-button");
const avatarForm = avatarModal.querySelector(".modal__form");
const avatarImageLinkInput = avatarModal.querySelector("#avatar-image-link");

const profileNameElement = document.querySelector(".profile__name");
const profileDescriptionElement = document.querySelector(
  ".profile__description"
);
const profileAvatarElement = document.querySelector(".profile__picture");

const previewModal = document.querySelector("#preview-modal");
const previewImageElement = previewModal.querySelector(".modal__image");
const previewCaptionElement = previewModal.querySelector(".modal__caption");
const previewCloseButton = previewModal.querySelector(
  ".modal__close-button_type_preview"
);

const cardsList = document.querySelector(".cards__list");

const deleteModal = document.querySelector("#delete-modal");
const cancelButton = deleteModal.querySelector("#cancel-button");
const deleteModelCloseButton = deleteModal.querySelector(
  ".modal__close-button_type_preview"
);

let selectedCard = null;
let selectedCardId = null;

const api = new Api({
  baseUrl: "https://around-api.en.tripleten-services.com/v1",
  headers: {
    authorization: "e51be421-8238-453e-addc-350b196b9d70",
    "Content-Type": "application/json",
  },
});

api
  .getAppInfo()
  .then(([cards, userData]) => {
    profileNameElement.textContent = userData.name;
    profileDescriptionElement.textContent = userData.about;
    profileAvatarElement.src = userData.avatar;

    cards.forEach((item) => {
      const cardElement = getCardElement(item);
      cardsList.append(cardElement);
    });
  })
  .catch(console.error);

function handleDeleteCard(cardElement, data) {
  selectedCard = cardElement;
  selectedCardId = data._id;

  openModal(deleteModal);
}

deleteModal.addEventListener("submit", handleDeleteSubmit);

function handleDeleteSubmit(event) {
  event.preventDefault();

  const submitButton = event.submitter;
  setButtonText(submitButton, true, "Delete", "Deleting...");

  api
    .deleteCard(selectedCardId)
    .then(() => {
      selectedCard.remove();
      closeModal(deleteModal);
    })
    .catch(console.error)
    .finally(() => {
      setButtonText(submitButton, false, "Delete", "Deleting...");
    });
}

function getCardElement(data) {
  const cardElement = cardTemplate.cloneNode(true);
  const cardTitleElement = cardElement.querySelector(".card__title");
  const cardImageElement = cardElement.querySelector(".card__image");
  const cardLikeButton = cardElement.querySelector(".card__like-button");
  const cardDeleteButton = cardElement.querySelector(".card__delete-button");

  cardImageElement.src = data.link;
  cardImageElement.alt = data.name;
  cardTitleElement.textContent = data.name;

  cardLikeButton.addEventListener("click", function () {
    const isLiked = cardLikeButton.classList.contains(
      "card__like-button_active"
    );

    api
      .changeLikeStatus(data._id, isLiked)
      .then((updatedCard) => {
        if (updatedCard.isLiked) {
          cardLikeButton.classList.add("card__like-button_active");
        } else {
          cardLikeButton.classList.remove("card__like-button_active");
        }
      })
      .catch(console.error);
  });

  cardDeleteButton.addEventListener("click", function () {
    handleDeleteCard(cardElement, data);
  });

  cardImageElement.addEventListener("click", function () {
    previewImageElement.src = data.link;
    previewImageElement.alt = data.name;
    previewCaptionElement.textContent = data.name;
    openModal(previewModal);
  });
  if (data.isLiked) {
    cardLikeButton.classList.add("card__like-button_active");
  }
  return cardElement;
}

function handleEscClose(event) {
  const openedModal = document.querySelector(".modal_is-opened");
  if (event.key === "Escape" && openedModal) {
    closeModal(openedModal);
  }
}

function handleOverlayClose(event) {
  if (event.target.classList.contains("modal")) {
    closeModal(event.target);
  }
}

function openModal(modal) {
  modal.classList.add("modal_is-opened");
  document.addEventListener("keydown", handleEscClose);
  modal.addEventListener("mousedown", handleOverlayClose);
}

function closeModal(modal) {
  modal.classList.remove("modal_is-opened");
  document.removeEventListener("keydown", handleEscClose);
  modal.removeEventListener("mousedown", handleOverlayClose);
}

previewCloseButton.addEventListener("click", function () {
  closeModal(previewModal);
});

deleteModelCloseButton.addEventListener("click", function () {
  closeModal(deleteModal);
});

cancelButton.addEventListener("click", function () {
  closeModal(deleteModal);
});

editProfileButton.addEventListener("click", function () {
  openModal(editProfileModal);
  editProfileNameInput.value = profileNameElement.textContent;
  editProfileDescriptionInput.value = profileDescriptionElement.textContent;
  resetValidation(
    editProfileForm,
    [editProfileNameInput, editProfileDescriptionInput],
    configure
  );
});

editProfileCloseButton.addEventListener("click", function () {
  closeModal(editProfileModal);
});

function handleEditProfileSubmit(event) {
  event.preventDefault();

  const submitButton = event.submitter;
  setButtonText(submitButton, true, "Save", "Saving...");

  api
    .editUserInfo({
      name: editProfileNameInput.value,
      about: editProfileDescriptionInput.value,
    })
    .then((data) => {
      profileNameElement.textContent = editProfileNameInput.value;
      profileDescriptionElement.textContent = editProfileDescriptionInput.value;
      closeModal(editProfileModal);
    })
    .catch(console.error)
    .finally(() => {
      setButtonText(submitButton, false, "Save", "Saving...");
    });
}

function handleAvatarProfileSubmit(event) {
  event.preventDefault();

  const submitButton = event.submitter;
  setButtonText(submitButton, true, "Save", "Saving...");

  api
    .editAvatarImage({
      avatar: avatarImageLinkInput.value,
    })
    .then((data) => {
      profileAvatarElement.src = data.avatar;
      avatarForm.reset();
      closeModal(avatarModal);
    })
    .catch(console.error)
    .finally(() => {
      setButtonText(submitButton, false, "Save", "Saving...");
    });
}

editProfileForm.addEventListener("submit", handleEditProfileSubmit);

newPostButton.addEventListener("click", function () {
  openModal(newPostModal);
});

newPostCloseButton.addEventListener("click", function () {
  closeModal(newPostModal);
});

function handleNewPostSubmit(event) {
  event.preventDefault();

  const name = newPostCaptionInput.value;
  const link = newPostImageLinkInput.value;

  const submitButton = event.submitter;
  setButtonText(submitButton, true, "Create", "Saving...");

  api
    .addNewCard({ name, link })
    .then((serverCard) => {
      const cardElement = getCardElement(serverCard);
      cardsList.prepend(cardElement);

      newPostForm.reset();

      const inputList = Array.from(
        newPostForm.querySelectorAll(configure.inputSelector)
      );
      const buttonElement = newPostForm.querySelector(
        configure.submitButtonSelector
      );
      toggleButtonState(inputList, buttonElement, configure);

      closeModal(newPostModal);
    })
    .catch(console.error)
    .finally(() => {
      setButtonText(submitButton, false, "Create", "Saving...");
    });
}

newPostForm.addEventListener("submit", handleNewPostSubmit);

avatarButton.addEventListener("click", function () {
  openModal(avatarModal);
});

avatarCloseButton.addEventListener("click", function () {
  closeModal(avatarModal);
});

avatarForm.addEventListener("submit", handleAvatarProfileSubmit);

enableValidation(configure);
