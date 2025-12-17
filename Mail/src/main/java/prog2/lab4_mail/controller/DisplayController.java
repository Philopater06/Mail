package prog2.lab4_mail.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import prog2.lab4_mail.DTO.MailFilterDto;
import prog2.lab4_mail.DTO.SortStrategyDto;
import prog2.lab4_mail.Service.DisplayService;
import prog2.lab4_mail.Service.MailService;

@RestController
@RequestMapping("/display")
@CrossOrigin(origins = "http://localhost:4200")
public class DisplayController {
    @Autowired
    private DisplayService displayService;

    @PostMapping("/paginateByFilter/{userId}")
    public ResponseEntity<?> paginateByFilter(@PathVariable Long userId, @RequestParam String type, @RequestBody MailFilterDto filters, @RequestParam int page) {
        return displayService.paginateByFilter(userId,type,filters,page);
    }

    @PostMapping("/paginateBySearch/{userId}")
    public ResponseEntity<?> paginateBySearch(@PathVariable Long userId, @RequestParam String type, @RequestParam String word, @RequestBody SortStrategyDto sorting, @RequestParam int page) {
        return displayService.paginateBySearch(userId,type,word,sorting,page);
    }
}
