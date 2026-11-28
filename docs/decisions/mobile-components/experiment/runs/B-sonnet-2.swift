import SwiftUI

// 1. Immediate-apply setting: CanonSwitch, saved on every flip.
struct NotificationSettingsScreen: View {
    @State private var pushEnabled = false

    func savePushPreference(_ enabled: Bool) async {
        // Stub: send the preference to the server.
    }

    var body: some View {
        Form {
            CanonSwitch("Push notifications", checked: Binding(
                get: { pushEnabled },
                set: { newValue in
                    pushEnabled = newValue
                    Task { await savePushPreference(newValue) }
                }
            ))
        }
    }
}

// 2. Quantity: nil means "no value", never 0.
struct CartQuantityScreen: View {
    @State private var quantity: Double? = 1

    var body: some View {
        Form {
            CanonNumberField("Quantity", value: $quantity,
                             minValue: 1, maxValue: 10, step: 1,
                             description: "Max 10 per order")
        }
    }
}

// 3. Terms agreement with error on submit.
struct SignUpTermsScreen: View {
    @State private var agreed = false
    @State private var showAgreementError = false

    func createAccount() {
        // Stub: create the account.
    }

    var body: some View {
        Form {
            CanonCheckbox("I agree to the Terms of Service",
                          checked: $agreed,
                          required: true,
                          validation: showAgreementError && !agreed
                            ? .invalid(errorMessage: "You must agree to continue")
                            : .valid)
            CanonButton("Create account") {
                if agreed {
                    showAgreementError = false
                    createAccount()
                } else {
                    showAgreementError = true
                }
            }
        }
    }
}

// 4. Icon-only toolbar action with pending state.
struct MessageListToolbarScreen: View {
    @State private var isDeleting = false

    func deleteSelectedMessages() async {
        // Stub: network request that takes a few seconds.
    }

    var body: some View {
        NavigationStack {
            Text("Messages")
                .toolbar {
                    ToolbarItem(placement: .primaryAction) {
                        CanonIconButton(Image(systemName: "trash"),
                                        accessibilityLabel: "Delete selected messages",
                                        pending: isDeleting,
                                        pendingLabel: "Deleting messages") {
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

// 5. Single choice among a few options, side by side, stable identifier stored.
enum ShippingMethod: String, Hashable {
    case standard
    case express
    case dawn
}

final class ShippingOrderModel: ObservableObject {
    @Published var shippingMethodID: String?
}

struct ShippingMethodScreen: View {
    @StateObject private var order = ShippingOrderModel()
    @State private var selection: ShippingMethod?

    var body: some View {
        Form {
            CanonRadioGroup("Shipping method",
                            selection: Binding(
                                get: { selection },
                                set: { newValue in
                                    selection = newValue
                                    order.shippingMethodID = newValue?.rawValue
                                }),
                            orientation: .horizontal) {
                CanonRadioOption("Standard", value: ShippingMethod.standard)
                CanonRadioOption("Express", value: ShippingMethod.express)
                CanonRadioOption("Dawn delivery", value: ShippingMethod.dawn)
            }
        }
    }
}

// 6. Long fixed list: CanonSelect with ISO codes as ids.
struct CountryPickerScreen: View {
    @State private var countryCode: String?

    private let countries: [(code: String, name: String)] = {
        Locale.Region.isoRegions
            .map { $0.identifier }
            .compactMap { code -> (String, String)? in
                guard let name = Locale.current.localizedString(forRegionCode: code) else { return nil }
                return (code, name)
            }
            .sorted { $0.1 < $1.1 }
    }()

    var body: some View {
        Form {
            CanonSelect("Country", selection: $countryCode, placeholder: "Select a country") {
                for country in countries {
                    CanonSelectItem(country.name, id: country.code)
                }
            }
        }
    }
}

// 7. Support form.
struct ContactFormScreen: View {
    @State private var email = ""
    @State private var message = ""
    @State private var showEmailError = false

    func submit() {
        // Stub: send the support request.
    }

    private var isEmailValid: Bool {
        let pattern = #"^[^\s@]+@[^\s@]+\.[^\s@]+$"#
        return email.range(of: pattern, options: .regularExpression) != nil
    }

    var body: some View {
        Form {
            CanonTextField("Email address", text: $email, type: .email,
                           validation: showEmailError && !isEmailValid
                            ? .invalid(errorMessage: "Enter a valid email address")
                            : .valid)
                .textContentType(.emailAddress)
            CanonTextArea("Message", text: $message, rows: 6)
            CanonButton("Submit") {
                if isEmailValid {
                    showEmailError = false
                    submit()
                } else {
                    showEmailError = true
                }
            }
        }
    }
}

// 8. Modal overlay that ignores outside taps.
struct EditProfileScreen: View {
    @State private var isOpen = false
    @State private var name = ""

    func saveProfile() {
        // Stub: save the profile.
    }

    var body: some View {
        VStack {
            CanonButton("Edit profile") { isOpen = true }
        }
        .canonDialog(open: $isOpen, closeOnInteractOutside: false) {
            CanonDialog(title: "Edit profile",
                        description: "Changes are visible to your followers") {
                CanonTextField("Name", text: $name)
            } footer: {
                CanonDialogClose("Close")
                CanonButton("Save") {
                    saveProfile()
                    isOpen = false
                }
            }
        }
    }
}
