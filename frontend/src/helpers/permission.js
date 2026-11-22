export const checkPermission = (user, permission) => {
  return user?.role?.permissions?.includes(permission) || false;
};
