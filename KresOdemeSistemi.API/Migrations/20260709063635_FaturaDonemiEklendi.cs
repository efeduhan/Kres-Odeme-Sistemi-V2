using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace KresOdemeSistemi.API.Migrations
{
    /// <inheritdoc />
    public partial class FaturaDonemiEklendi : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "FaturaDonemAy",
                table: "Faturalar",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<int>(
                name: "FaturaDonemYil",
                table: "Faturalar",
                type: "int",
                nullable: false,
                defaultValue: 0);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "FaturaDonemAy",
                table: "Faturalar");

            migrationBuilder.DropColumn(
                name: "FaturaDonemYil",
                table: "Faturalar");
        }
    }
}
