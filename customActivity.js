(function () {
  const connection = new Postmonger.Session();
  let payload = {};

  function onRender() {
    connection.trigger("ready");
  }

  function onInitActivity(data) {
    if (data) {
      payload = data;
    }

    const inArgs = payload?.arguments?.execute?.inArguments || [];

    const getVal = (key) => {
      const found = inArgs.find((item) =>
        Object.prototype.hasOwnProperty.call(item, key)
      );
      return found ? found[key] : "";
    };

    document.getElementById("fromEmail").value = getVal("fromEmail") || "";
    document.getElementById("subject").value = getVal("subject") || "";
    document.getElementById("htmlContent").value = getVal("htmlContent") || "";

    connection.trigger("updateButton", {
      button: "next",
      text: "done",
      visible: true,
      enabled: true
    });
  }

  function onClickedNext() {
    const fromEmail = document.getElementById("fromEmail").value.trim();
    const subject = document.getElementById("subject").value.trim();
    const htmlContent = document.getElementById("htmlContent").value;

    const existingInArgs = payload?.arguments?.execute?.inArguments || [];
    const contactArgs = existingInArgs.filter(
      (item) =>
        !("fromEmail" in item || "subject" in item || "htmlContent" in item)
    );

    payload.arguments = payload.arguments || {};
    payload.arguments.execute = payload.arguments.execute || {};
    payload.arguments.execute.inArguments = [
      ...contactArgs,
      { fromEmail },
      { subject },
      { htmlContent }
    ];

    payload.metaData = payload.metaData || {};
    payload.metaData.isConfigured = true;

    connection.trigger("updateActivity", payload);
  }

  connection.on("initActivity", onInitActivity);
  connection.on("clickedNext", onClickedNext);

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", onRender);
  } else {
    onRender();
  }
})();