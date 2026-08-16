Sidebar.section({
  title,
  collapsed,
  sticky : true,
  tools  : {
    plus: type !== 'deactivated' && Modal({
      width: 280
    },
      Create({
        type,
        reload,
        sidebarRefresh
      })
    ),
    minus: Modal({
      width: 280
    },
      Create({
        type
      })
    )
  }
},
  s``('view')
)
