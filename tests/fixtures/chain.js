s``({
  onclick : async() => {
    await sql`
      insert into orders (account_id, template) values (${ a.account_id }, '')
      returning *
    `
    .then(([{ order_id }]) => s.route('/orders/' + order_id))
  }
},
  'Create'
)
