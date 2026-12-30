use std::process::ExitCode;

use serde_json::json;

const PROTOCOL: u32 = 1;

fn main() -> ExitCode {
    let command = std::env::args().nth(1).unwrap_or_default();
    println!(
        "{}",
        error("internal", &format!("Command not implemented: {command:?}"))
    );
    ExitCode::FAILURE
}

fn error(kind: &str, message: &str) -> serde_json::Value {
    json!({ "protocol": PROTOCOL, "error": { "kind": kind, "message": message } })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn error_has_the_same_shape_as_the_fixture() {
        let fixture: serde_json::Value =
            serde_json::from_str(include_str!("../../protocol/fixtures/error.json")).unwrap();
        let output = error("case_not_found", "There is no case named \"missing\".");
        assert_eq!(output, fixture);
    }
}
