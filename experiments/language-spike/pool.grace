use std.sys
use std.str

// All distances are tenths of a logical unit.
struct Axis { pos: i64, size: i64 }

fn clamp(n: i64, lo: i64, hi: i64) -> i64 {
    if n < lo { return lo }
    if n > hi { hi } else { n }
}

fn transform(pos: i64, size: i64, delta: i64, edge: i64, minimum: i64, limit: i64) -> Axis {
    if edge == 2 {
        return Axis { pos: clamp(pos + delta, 0, limit - size), size: size }
    }
    if edge < 0 {
        let next = clamp(pos + delta, 0, pos + size - minimum)
        return Axis { pos: next, size: pos + size - next }
    }
    let next = if edge > 0 { clamp(size + delta, minimum, limit - pos) } else { size }
    Axis { pos: pos, size: next }
}

fn resolve(global: i64, preset: i64, local: i64) -> i64 {
    if local >= 0 { return local }
    if preset >= 0 { preset } else { global }
}

fn valid(a: Vec[i64]) -> bool {
    if a[0] < 0 || a[1] < 0 || a[2] < 1656 || a[3] < 567 { return false }
    if a[0] + a[2] > 3840 || a[1] + a[3] > 6840 { return false }
    if a[4] < 0 || a[4] > 8 || a[12] < 1 || a[12] > 10000000 { return false }
    for i in 7..12 {
        if a[i] < -1 || a[i] > 3 { return false }
    }
    a[7] >= 0 && a[10] >= 0
}

fn run(a: Vec[i64]) {
    var x = Axis { pos: 0, size: 0 }
    var y = Axis { pos: 0, size: 0 }
    let cards = resolve(a[7], a[8], a[9])
    let motion = resolve(a[10], -1, a[11])
    var sum: i64 = 0
    for i in 0..a[12] {
        let grip = (a[4] + i) % 9
        let h = match grip { 0 => 2, 1 | 7 | 8 => -1, 3 | 4 | 5 => 1, _ => 0 }
        let v = match grip { 0 => 2, 1 | 2 | 3 => -1, 5 | 6 | 7 => 1, _ => 0 }
        x = transform(a[0], a[2], a[5] + i % 997, h, 1656, 3840)
        y = transform(a[1], a[3], a[6] - i % 761, v, 567, 6840)
        sum += x.pos + 3 * y.pos + 5 * x.size + 7 * y.size + 11 * cards + 13 * motion
    }
    println("${x.pos} ${y.pos} ${x.size} ${y.size} $cards $motion $sum")
}

fn main() -> i64 {
    if sys.argc() != 14 { return 2 }
    var a: Vec[i64] = []
    for i in 1..14 {
        let n = str.parse_i64_or(sys.arg(i), 10000001)
        if n < -10000000 || n > 10000000 { return 2 }
        a.push(n)
    }
    if !valid(a) { return 2 }
    run(a)
    0
}

test "north and west handles keep the far edge fixed" {
    let b = transform(80, 3680, 3456, -1, 1656, 3840)
    assert b.pos == 2104 && b.size == 1656
}

test "inheritance is per slot" {
    assert resolve(1, 3, 0) == 0
    assert resolve(1, 3, -1) == 3
    assert resolve(1, -1, -1) == 1
}
