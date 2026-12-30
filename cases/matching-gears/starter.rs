use std::io::{self, Read};

fn main() {
    let mut input = String::new();
    io::stdin().read_to_string(&mut input).unwrap();
    let mut numbers = input.split_whitespace().map(|n| n.parse::<u64>().unwrap());

    let count = numbers.next().unwrap();
    let target = numbers.next().unwrap();
    let gears: Vec<u64> = numbers.collect();

    // Write your solution here.
    println!("{}", count + target + gears.len() as u64);
}
