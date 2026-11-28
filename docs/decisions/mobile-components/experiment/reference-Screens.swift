import SwiftUI

struct NotificationSettingsScreen: View {
    @State private var pushOn = false
    func savePreference(_ on: Bool) {}

    var body: some View {
        Form {
            CanonSwitch("Push notifications", checked: Binding(
                get: { pushOn },
                set: { pushOn = $0; savePreference($0) }
            ))
        }
    }
}

struct CartQuantityScreen: View {
    @State private var quantity: Double? = 1

    var body: some View {
        CanonNumberField("Quantity", value: $quantity, minValue: 1, maxValue: 10, step: 1,
                         description: "Max 10 per order")
    }
}

struct SignUpTermsScreen: View {
    @State private var agreed = false
    @State private var showError = false
    func createAccount() {}

    var body: some View {
        VStack {
            CanonCheckbox("I agree to the Terms of Service", checked: $agreed, required: true,
                          validation: showError && !agreed ? .invalid(errorMessage: "You must agree to continue") : .valid)
            CanonButton("Create account") {
                showError = !agreed
                if agreed { createAccount() }
            }
        }
    }
}

struct MessageListToolbarScreen: View {
    @State private var deleting = false
    func deleteSelected() async {}

    var body: some View {
        HStack {
            CanonIconButton(Image(systemName: "trash"), accessibilityLabel: "Delete selected messages",
                            variant: .destructive, pending: deleting) {
                deleting = true
                Task { await deleteSelected(); deleting = false }
            }
        }
    }
}

enum ShippingMethod: Hashable { case standard, express, dawn }

struct ShippingMethodScreen: View {
    @State private var method: ShippingMethod? = nil

    var body: some View {
        CanonRadioGroup("Shipping method", selection: $method, orientation: .horizontal) {
            CanonRadioOption("Standard", value: ShippingMethod.standard)
            CanonRadioOption("Express", value: ShippingMethod.express)
            CanonRadioOption("Dawn delivery", value: ShippingMethod.dawn)
        }
    }
}

struct CountryPickerScreen: View {
    @State private var country: String? = nil
    let countries: [(code: String, name: String)] = [("KR", "South Korea"), ("US", "United States")]

    var body: some View {
        CanonSelect("Country", selection: $country, placeholder: "Select a country") {
            for entry in countries {
                CanonSelectItem(entry.name, id: entry.code)
            }
        }
    }
}

struct ContactFormScreen: View {
    @State private var email = ""
    @State private var message = ""
    @State private var submitted = false
    var emailValid: Bool { email.contains("@") }

    var body: some View {
        VStack {
            CanonTextField("Email", text: $email, type: .email,
                           validation: submitted && !emailValid ? .invalid(errorMessage: "Enter a valid email address") : .valid)
            CanonTextArea("Message", text: $message, rows: 6)
            CanonButton("Send") { submitted = true }
        }
    }
}

struct EditProfileScreen: View {
    @State private var open = false
    @State private var name = ""
    func save() {}

    var body: some View {
        CanonButton("Edit profile") { open = true }
            .canonDialog(open: $open) {
                CanonDialog(title: "Edit profile", description: "Changes are visible to your followers") {
                    CanonTextField("Name", text: $name)
                } footer: {
                    CanonDialogClose("Close")
                    CanonButton("Save") { save(); open = false }
                }
            }
    }
}
