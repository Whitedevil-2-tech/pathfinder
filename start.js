function validateStartAndEnd() {
  if (!start || !end) {
    showToast("Set start & end nodes first!");
    return false;
  }
  return true;
}
