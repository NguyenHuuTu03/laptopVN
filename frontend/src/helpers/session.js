export const createSessionId = () => {
  return crypto.randomUUID();
};

export const getSessionId = () => {
  const SESSION_KEY = "laptopvn_chat";
  let id = sessionStorage.getItem(SESSION_KEY);

  if (!id) {
    id = createSessionId();
    sessionStorage.setItem(SESSION_KEY, id);
  }

  return id;
};
