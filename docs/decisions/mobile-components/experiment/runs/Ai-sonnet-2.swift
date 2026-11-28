import CanonUI
import SwiftUI

// 1. Switch that saves immediately on change.
struct NotificationSettingsScreen: View {
    @State private var pushEnabled = false

    func savePreference(_ value: Bool) async {
        // Stub: send the preference to the server.
    }

    var body: some View {
        NavigationStack {
            Form {
                CanonSwitch("Push notifications", checked: $pushEnabled)
            }
            .onChange(of: pushEnabled) { newValue in
                Task { await savePreference(newValue) }
            }
        }
    }
}

// 2. Quantity input: optional Double distinguishes "no value" from a number.
struct CartQuantityScreen: View {
    @State private var quantity: Double? = 1

    var body: some View {
        VStack(alignment: .leading) {
            CanonNumberField(
                "Quantity",
                value: $quantity,
                minValue: 1,
                maxValue: 10,
                step: 1,
                description: "Max 10 per order"
            )
        }
        .padding()
    }
}

// 3. Terms agreement with error on submit.
struct SignUpTermsScreen: View {
    @State private var agreed = false
    @State private var showError = false

    func createAccount() {
        // Stub: create the account.
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 16) {
            CanonCheckbox(
                "I agree to the Terms of Service",
                checked: $agreed,
                required: true,
                validation: showError && !agreed ? .invalid(errorMessage: "You must agree to continue") : .valid
            )
            CanonButton("Create account") {
                if agreed {
                    showError = false
                    createAccount()
                } else {
                    showError = true
                }
            }
        }
        .padding()
        .onChange(of: agreed) { newValue in
            if newValue { showError = false }
        }
    }
}

// 4. Icon-only delete button with pending state.
struct MessageListToolbarScreen: View {
    @State private var isDeleting = false

    func deleteSelectedMessages() async {
        // Stub: network call taking a few seconds.
    }

    var body: some View {
        NavigationStack {
            List { Text("Messages") }
                .toolbar {
                    ToolbarItem(placement: .primaryAction) {
                        CanonIconButton(
                            Image(systemName: "trash"),
                            accessibilityLabel: "Delete selected messages",
                            pending: isDeleting
                        ) {
                            guard !isDeleting else { return }
                            isDeleting = true
                            Task {
                                await deleteSelectedMessages()
                                isDeleting = false
                            }
                        }
                    }
                }
        }
    }
}

// 5. Horizontal radio group with stable identifiers.
enum ShippingMethod: String, Hashable {
    case standard
    case express
    case dawn
}

struct ShippingMethodScreen: View {
    @State private var method: ShippingMethod? = nil

    var body: some View {
        VStack(alignment: .leading) {
            CanonRadioGroup("Shipping method", selection: $method, orientation: .horizontal) {
                CanonRadioOption("Standard", value: ShippingMethod.standard)
                CanonRadioOption("Express", value: ShippingMethod.express)
                CanonRadioOption("Dawn delivery", value: ShippingMethod.dawn)
            }
        }
        .padding()
    }
}

// 6. Select with ISO codes as ids.
struct CountryPickerScreen: View {
    @State private var countryCode: String? = nil

    private var countries: [(code: String, name: String)] {
        Locale.Region.isoRegions
            .filter { $0.subRegions.isEmpty && $0.identifier.count == 2 }
            .compactMap { region in
                Locale.current.localizedString(forRegionCode: region.identifier)
                    .map { (code: region.identifier, name: $0) }
            }
            .sorted { $0.name < $1.name }
    }

    var body: some View {
        CanonSelect("Country", selection: $countryCode, placeholder: "Select a country") {
            for country in countries {
                CanonSelectItem(country.name, id: country.code)
            }
        }
        .padding()
    }
}

// 7. Contact form.
struct ContactFormScreen: View {
    @State private var email = ""
    @State private var message = ""
    @State private var emailInvalid = false

    private func isValidEmail(_ s: String) -> Bool {
        let parts = s.split(separator: "@", omittingEmptySubsequences: false)
        guard parts.count == 2, !parts[0].isEmpty, parts[1].contains("."),
              !parts[1].hasPrefix("."), !parts[1].hasSuffix("."),
              !s.contains(" ") else { return false }
        return true
    }

    func submit() {
        // Stub: send the support request.
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 16) {
            CanonTextField(
                "Email",
                text: $email,
                type: .email,
                required: true,
                validation: emailInvalid ? .invalid(errorMessage: "Enter a valid email address") : .valid
            )
            CanonTextArea("Message", text: $message, rows: 6)
            CanonButton("Send") {
                if isValidEmail(email) {
                    emailInvalid = false
                    submit()
                } else {
                    emailInvalid = true
                }
            }
        }
        .padding()
    }
}

// 8. Dialog that does not dismiss on outside tap.
struct EditProfileScreen: View {
    @State private var open = false
    @State private var name = ""

    func saveProfile() {
        // Stub: save the profile.
    }

    var body: some View {
        VStack {
            CanonButton("Edit profile") { open = true }
        }
        .canonDialog(open: $open, closeOnInteractOutside: false) {
            CanonDialog(
                title: "Edit profile",
                description: "Changes are visible to your followers",
                closeIconAccessibilityLabel: "Close"
            ) {
                CanonTextField("Name", text: $name)
            } footer: {
                CanonDialogClose("Close")
                CanonButton("Save") {
                    saveProfile()
                    open = false
                }
            }
        }
    }
}
