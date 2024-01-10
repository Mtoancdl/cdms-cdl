const renderTitle = (location, studyName, centerNumber, centerUser) => {
  let title;

  switch (location.pathname) {
    case "/":
      title = centerUser ? "Stock" : "Studies";
      break;
    case "/centers":
      title = "Centers";
      break;
    case "/users":
      title = "Users";
      break;
    case "/studies":
      title = "Studies";
      break;
    case "/materials":
      title = "Material List";
      break;
    case "/orders":
      title = "Orders";
      break;
    case "/orders/":
      title = "Orders";
      break;
    case "/orders/new":
      title = "Create a new order";
      break;
    case "/orders/confirm":
      title = "Confirm order";
      break;
    case "/productions":
      title = (centerNumber || centerUser) ? "Stock" : "Productions";
      break;
    case "/sponsors":
      title = "Sponsors";
      break;
    case "/center-info":
      title = "Profile";
      break;
    case "/order-info":
      title = "Order Info";
      break;
    default:
      title = "Dashboard";
  }

  // If a center is selected, display studyname + centerNumber + title
  if (studyName && centerNumber) {
    title = `${studyName} | Center ${centerNumber} | ${title}`;
  }
  // If only a study is selected, display studyname + title
  else if (studyName) {
    title = `${studyName} | ${title}`;
  }
  return title;
};

export default renderTitle;