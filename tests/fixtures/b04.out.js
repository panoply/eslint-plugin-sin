fetch(url)
  .then(r => handle(
    r.json()
  ))
