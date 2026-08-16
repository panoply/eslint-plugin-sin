modal.show(s(() => () =>
              s`
                min-width 800
                p 20
                fs 16
              `(
                s`h1`('Activity'),
                s`
                  d grid
                  gtc fit-content(175px) 50 1fr
                  gap 0 30
                `(
                  changes.flatMap(x => [
                    s`
                      d flex
                      fd column
                      mt 16
                      fw bold
                    `(
                      datie`d. MMM y @ hh:mm`(x.changed_at),
                      x.account_id !== a.account_id && s`span fs 12; o .5`('From merged account')
                    ),
                    s``(
                      s`
                        h 100%
                        position relative
                        mt 4
                      `(
                        s`
                          h 100%
                          position absolute
                          top 10
                          left 24
                          border-right 1px solid #ddd
                        `,
                        s`
                          position absolute
                          bc hsla(200, 100%, 50%, 0.35)
                          w 51
                          h 51
                          c white
                          fw bold
                          br 50%
                          fs 14
                          d flex
                          ai center
                          jc center
                        `({
                          title: x.changed_by_name
                        },
                          s`
                            w 70%
                            h 70%
                            d flex
                            jc center
                            ai center
                            bc $blue
                            br 50%
                          `(
                            initials.raw(x.changed_by_name)
                          )
                        )
                      )
                    ),
                    s`
                      p 15 0
                      > * > :first-child {
                        fw bold
                      }
                    `(
                      x.change_type === 'account:insert' && s``(
                        s`; tt capitalize`(x.data.account_type + ' created'),
                        x.data.new && x.data.new.config && configView({ config: JSON.parse(x.data.new.config) })
                      ),
                      x.change_type === 'device:delete' && s``(
                        s``('Device removed on ' + x.data.product_name),
                        s`a
                          fs 12
                          text-decoration underline
                        `({
                          href    : '/devices/' + x.data.device_id,
                          onclick : () => modal.close()
                        },
                          x.data.hostname
                        )
                      ),
                      x.change_type === 'point:update' && (
                        s``('Point config updated'),
                          s`; fs 12`(x.data.product_name),
                          fieldChanges(x.data)
                      ),
                      x.change_type === 'account:c5:insert' && s``(
                        s``('C5 Account added'),
                        s(async() => {
                          const [c5s] = await c5`
                            select
                              rownumber,
                              replace(ltrim(account), '', '') as account
                            from custtable c
                            where rownumber = ${ x.data.customer_rownumber }
                              and c.dataset in ('AMU', 'USA')
                          `

                          return c5s
                            ? s` fs 12`(c5s.account + ' - ' + c5s.name)
                            : s`span fs 12;bc $red;p 4 8;c white;br 3`('Customer info not found in C5!')
                        })
                      ),
                      x.change_type === 'point_app:update' && s``(
                        s``('App Config Updated'),
                        s(async() => {
                          const oldConfig = x.data.old.config ? JSON.parse(x.data.old.config) : []
                          const newConfig = JSON.parse(x.data.new.config)

                          const getBrand = async x => {
                            const [brand = {}] = await amuseic`
                              select
                                szbrandname as name
                              from tadmin_loc_branddesc
                              where gbrandid = ${ x }
                            `

                            return brand.name
                          }

                          const view = x => Object.entries(x).map(([k, v]) => s``(
                            s`b`(k + ': '),
                            k === 'brand'
                              ? getBrand(v)
                              : v
                          ))

                          return s`
                            d flex
                            gap 10
                            fs 12
                            w 100%
                            overflow scroll
                          `(
                            s` d flex; fd column`(
                              oldConfig.length === 0
                                ? '<no value>'
                                : view(oldConfig)
                            ),
                            s` d flex; ai center; jc center`('->'),
                            s` d flex; fd column`(
                              view(newConfig)
                            )
                          )
                        })
                      )
                    )
                  ])
                )
              )
            ))
