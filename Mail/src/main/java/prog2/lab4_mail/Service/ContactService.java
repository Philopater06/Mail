package prog2.lab4_mail.Service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import prog2.lab4_mail.DTO.ContactRequestDto;
import prog2.lab4_mail.entity.Contact;
import prog2.lab4_mail.entity.User;
import prog2.lab4_mail.repository.ContactRepository;
import prog2.lab4_mail.repository.UserRepository; // Assuming you have this

import java.util.Comparator;
import java.util.List;

@Service
public class ContactService {

    @Autowired
    private ContactRepository contactRepository;

    @Autowired
    private UserRepository userRepository;

    // ADD CONTACT
    public ResponseEntity<?> addContact(Long userId, ContactRequestDto contact) {
        // Check that user exists
        User user = userRepository.findById(userId)
                .orElse(null);
        if (user == null) {
            return ResponseEntity.badRequest().body("User not found");
        }
        // Check if contact already exists
        if(contactRepository.existsByUser_UserIdAndEmail(userId, contact.getEmail())){
            return ResponseEntity.ok("This email is already in your contacts.");
        }

        //validate email and make sure user cant add himself
        User u = userRepository.findByEmail(contact.getEmail()).orElse(null);
        if (u == null) {
            return ResponseEntity.badRequest().body("Email not found");
        }
        if(user.equals(u)){
            return ResponseEntity.badRequest().body("You cant add yourself to your contacts.");
        }

        // Add the new contact
//        contact.setUser(user);
        Contact newContact = Contact.builder()
                .user(user)
                .email(contact.getEmail())
                .fullName(contact.getFullName())
                .build();
        contactRepository.save(newContact);
        return ResponseEntity.ok(newContact);
    }

    // GET ALL CONTACTS
    public List<Contact> getUserContacts(Long userId) {
        return contactRepository.findAllByUser_UserId(userId);
    }

    // UPDATE CONTACT
    public ResponseEntity<?> updateContact(Long contactId, ContactRequestDto contactDetails) {
      Contact contact = contactRepository.findById(contactId)
        .orElse(null);
      if (contact == null) {
        return ResponseEntity.badRequest().body("Contact not found");
      }

      User user = contact.getUser();

      User u = userRepository.findByEmail(contactDetails.getEmail()).orElse(null);
      if (u == null) {
        return ResponseEntity.badRequest().body("Email not found");
      }


      if (user.getUserId().equals(u.getUserId())) {
        return ResponseEntity.badRequest().body("You cannot add yourself to your contacts.");
      }

      if (!contact.getEmail().equals(contactDetails.getEmail()) &&
        contactRepository.existsByUser_UserIdAndEmail(user.getUserId(), contactDetails.getEmail())) {
        return ResponseEntity.badRequest().body("This email is already in your contacts.");
      }

      contact.setFullName(contactDetails.getFullName());
      contact.setEmail(contactDetails.getEmail());
      contactRepository.save(contact);
      return ResponseEntity.ok(contact);
    }

    // DELETE CONTACT
    public void deleteContact(Long contactId) {
        contactRepository.deleteById(contactId);
    }

    // SEARCH CONTACT
    public List<Contact> searchContacts(Long userId, String query) {

        String lowerCaseQuery = query.toLowerCase();
        return contactRepository.findAllByUser_UserId(userId).stream()
                .filter(c -> c.getEmail().toLowerCase().contains(lowerCaseQuery) ||
                        c.getFullName().toLowerCase().contains(lowerCaseQuery))
                .toList();

    }

  public List<Contact> sortContacts(Long userId, String direction) {
    List<Contact> contacts = contactRepository.findAllByUser_UserId(userId);
    if ("desc".equalsIgnoreCase(direction)) {
      contacts.sort(Comparator.comparing(Contact::getFullName, String.CASE_INSENSITIVE_ORDER).reversed());
    } else {
      contacts.sort(Comparator.comparing(Contact::getFullName, String.CASE_INSENSITIVE_ORDER));
    }
    return contacts;
  }
}
