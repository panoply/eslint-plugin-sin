function kmb(x) {
  return x < 100 ? x : x < 1e3 ? '99+'
    : x < 1e6 ? Math.floor(x / 1e3) + 'k'
    : x < 1e7 ? Math.floor(x / 1e5) / 10 + 'm'
    : x < 1e9 ? Math.floor(x / 1e6) + 'm'
    : x < 1e10 ? Math.floor(x / 1e8) / 10 + 'b'
    : Math.floor(x / 1e9) + 'b'
}
