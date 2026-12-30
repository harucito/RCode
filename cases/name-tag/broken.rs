fn count(name: String) -> usize {
    name.chars().count()
}

pub fn tag() -> String {
    let name = String::from("Ada");
    let letters = count(name);
    format!("{name} has {letters} letters")
}
