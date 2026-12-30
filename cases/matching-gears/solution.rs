use std::collections::HashMap;
use std::io::{self, Read};

fn main() {
    let mut input = String::new();
    io::stdin().read_to_string(&mut input).unwrap();
    let mut numbers = input.split_whitespace().map(|n| n.parse::<u64>().unwrap());

    let _count = numbers.next().unwrap();
    let target = numbers.next().unwrap();

    let mut seen: HashMap<u64, u64> = HashMap::new();
    let mut pairs = 0;
    for gear in numbers {
        if let Some(partner) = target.checked_sub(gear) {
            pairs += seen.get(&partner).copied().unwrap_or(0);
        }
        *seen.entry(gear).or_insert(0) += 1;
    }
    println!("{pairs}");
}
