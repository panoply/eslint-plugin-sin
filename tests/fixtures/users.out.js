import s from 'sin'

export default s((attrs, [], context) => {

  return ({}, [], { sql, route, reload, sidebarRefresh }) => Window({
    controls: true
  },
    s.is.mobile || Sidebar(
      [
        ['Users', 'user', false]
      ].map(([title, type, collapsed]) =>
        Sidebar.section({
          title,
          collapsed,
          refresh : sidebarRefresh,
          sticky  : true,
          tools   : {
            plus: type !== 'deactivated' && Modal({
              width: 280
            },
              Create({
                type,
                reload,
                sidebarRefresh
              })
            )
          },
          data: () => sql`
            select u.user_id
            from users u
            where (${ type !== 'machine' } or u.machine = true)
          `
        }, x =>
          Sidebar.item({
            key  : x.user_id,
            icon : (
            x.machine
              ? Icon.blocks` w 16; ml 2`
              : Icon.user` w 16; ml 3`
          )
          })
        )
      )
    ),
    route({
      '/' : () => Empty('Select User', 'Choose a user.')
    },
      {
        ...attrs
      })
  )
})
