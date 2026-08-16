s``({
  a: 1
},
  s` `(
    x.store.name + ' '
      + (x.store.type == 'storage' ? x.store.subCategoryName : x.store.type)
      + ' ' + x.store.color
  ),
  s` `(x.store.table)
)
