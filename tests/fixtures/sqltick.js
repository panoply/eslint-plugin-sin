s``({
  onsave: async val => {
    try {
      sql`
        update point_apps
          set config = ${ v }::jsonb
            where id = ${ id }
            `
      app.config = JSON.parse(val)
    }
    catch (err) {
      alert('JSON error')
    }
  }
})
